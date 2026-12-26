"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/createClient";
import type { RealtimeChannel } from "@supabase/supabase-js";

export type MessageRow = {
  id: string;
  conversation_id: string;
  author_id: string;
  content: string;
  is_deleted: boolean;
  edited_at: string | null;
  created_at: string;
};

/**
 * Hook: real-time messages for a conversation via Supabase Realtime.
 *
 * Subscribes to INSERT events on `messages` for a conversation id, and
 * appends newly inserted rows to local state. The caller keeps the local
 * list in sync via `messages` passed in; on new event we append.
 *
 * Returns `[messages, loading, error]` where `messages` is the latest
 * combined list (locally provided + real-time arrivals).
 */
export function useConversationMessages({
  conversationId,
  messages,
  me,
}: {
  conversationId: string | null;
  messages: MessageRow[];
  me: string | null;
}) {
  const [rtMessages, setRtMessages] = useState<MessageRow[]>(messages);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const supabase = useMemo(() => createClient(), []);

  const append = useCallback(
    (payload: { new: MessageRow }) => {
      const msg = payload.new;
      if (!msg || msg.conversation_id !== conversationId) return;
      setRtMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    },
    [conversationId]
  );

  useEffect(() => {
    if (!conversationId || !me) {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      setRtMessages(messages);
      return;
    }

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        append
      )
      .subscribe();

    channelRef.current = channel;

    // Reconcile local state when the provided messages change (e.g. page load).
    setRtMessages(messages);

    return () => {
      const ch = channelRef.current;
      if (ch) supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [conversationId, me, supabase, append, messages]);

  return rtMessages;
}
