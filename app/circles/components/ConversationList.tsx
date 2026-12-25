"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button, ErrorNote, InfoNote, Textarea } from "./ui";

type MessageRow = {
  id: string;
  conversation_id: string;
  author_id: string;
  content: string;
  is_deleted: boolean;
  edited_at: string | null;
  created_at: string;
};

interface ConversationListProps {
  conversations: Array<{
    id: string;
    circle_id: string | null;
    title: string | null;
    created_at: string;
  }>;
  onSelect: (id: string) => void;
  activeId: string | null;
}

export function ConversationList({
  conversations,
  onSelect,
  activeId,
}: ConversationListProps) {
  return (
    <div className="flex-1 border-r border-border">
      <nav className="h-full overflow-y-auto p-3 space-y-1">
        {conversations.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors",
              activeId === c.id ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
            )}
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{c.title || "Conversation"}</p>
            </div>
          </button>
        ))}
      </nav>
    </div>
  );
}

interface MessageItemProps {
  message: MessageRow;
  isOwn: boolean;
}

export function MessageItem({ message, isOwn }: MessageItemProps) {
  const time = new Date(message.created_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (message.is_deleted) {
    return (
      <div className={cn("flex items-end gap-2 px-2", isOwn ? "justify-end" : "justify-start")}>
        <span className="text-[10px] text-muted-foreground italic">{isOwn ? "You deleted this message" : "Message deleted"}</span>
      </div>
    );
  }

  return (
    <div className={cn("flex items-end gap-2 px-2", isOwn ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "rounded-lg px-3 py-1.5 text-xs whitespace-pre-wrap break-words max-w-[80%]",
          isOwn
            ? "bg-foreground text-background"
            : "bg-muted text-foreground border border-border/60"
        )}
      >
        {message.content}
        <br />
        <span className="text-[10px] opacity-60 block mt-0.5">{time}</span>
      </div>
    </div>
  );
}

interface MessageListProps {
  messages: MessageRow[];
  me: string;
}

export function MessageList({ messages, me }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.length === 0 ? (
        <div className="h-full flex items-center justify-center">
          <InfoNote>No messages yet. Start the conversation.</InfoNote>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <MessageItem
              key={m.id}
              message={m}
              isOwn={m.author_id === me}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface MessageInputProps {
  conversationId: string;
  onSent: () => void;
}

export function MessageInput({ conversationId, onSent }: MessageInputProps) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(async () => {
    if (!content.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation_id: conversationId, content }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Could not send message");
      }
      setContent("");
      onSent();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send message");
    } finally {
      setSending(false);
    }
  }, [content, conversationId, onSent]);

  return (
    <div className="border-t border-border p-3 bg-card">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <div className="flex gap-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type a message…"
          disabled={sending}
          className="flex-1 min-h-[40px] max-h-[120px] resize-none"
        />
        <Button
          onClick={send}
          disabled={sending || !content.trim()}
          className="h-10 px-3"
        >
          Send
        </Button>
      </div>
    </div>
  );
}