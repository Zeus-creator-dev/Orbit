"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConversationList } from "@/app/circles/components/ConversationList";
import { useConversationMessages } from "@/app/circles/components/useConversationMessages";

export default function MessagesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<
    Array<{ id: string; circle_id: string | null; title: string | null; created_at: string }>
  >([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [baseMessages, setBaseMessages] = useState<
    Array<{
      id: string;
      conversation_id: string;
      author_id: string;
      content: string;
      is_deleted: boolean;
      edited_at: string | null;
      created_at: string;
    }>
  >([]);
  const [me, setMe] = useState<string | null>(null);

  const messages = useConversationMessages({ conversationId: activeId, messages: baseMessages, me });

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load conversations");
    const json = await res.json();
    setConversations(json.conversations ?? []);
  }, []);

  const loadMessages = useCallback(async (id: string) => {
    const res = await fetch(`/api/messages/${id}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load messages");
    const json = await res.json();
    setBaseMessages(json.messages ?? []);
    setMe(json.me ?? null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const statusRes = await fetch("/api/onboarding/status", { cache: "no-store" });
        const status = (await statusRes.json()) as { authenticated: boolean; onboardingCompleted: boolean };
        if (!status.authenticated || !status.onboardingCompleted) {
          router.replace(status.authenticated ? "/discover" : "/sign-in");
          return;
        }
        setLoading(true);
        await loadConversations();
        if (conversations.length && !activeId) {
          setActiveId(conversations[0].id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadConversations, activeId, conversations.length]);

  useEffect(() => {
    if (activeId) loadMessages(activeId);
  }, [activeId, loadMessages]);

  if (loading || !me) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <p className="text-sm text-muted-foreground text-center">Loading messages…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <p className="text-xs text-destructive text-center">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px] w-full max-w-4xl mx-auto border border-border rounded-2xl overflow-hidden">
      <ConversationList
        conversations={conversations}
        onSelect={setActiveId}
        activeId={activeId}
      />
      <div className="flex-1 flex flex-col border-l border-border">
        {activeId ? (
          <div className="flex-1 flex flex-col">
            <div className="p-3 border-b border-border font-semibold text-sm">
              Conversation
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <p className="text-xs text-muted-foreground">No messages yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-end gap-2 px-2 ${
                        m.author_id === me ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`rounded-lg px-3 py-1.5 text-xs whitespace-pre-wrap break-words max-w-[80%] ${
                          m.author_id === me
                            ? "bg-foreground text-background"
                            : "bg-muted text-foreground border border-border/60"
                        }`}
                      >
                        {m.content}
                        <br />
                        <span className="text-[10px] opacity-60 block mt-0.5">
                          {new Date(m.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem("content") as HTMLTextAreaElement | null;
                if (!input?.value.trim()) return;
                fetch("/api/messages", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ conversation_id: activeId, content: input.value.trim() }),
                }).then(async (res) => {
                  if (!res.ok) {
                    const json = await res.json().catch(() => ({}));
                    alert(json.error ?? "Could not send message");
                    return;
                  }
                  input.value = "";
                });
              }}
              className="border-t border-border p-3"
            >
              <textarea
                name="content"
                placeholder="Type a message…"
                className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
              />
            </form>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-xs text-muted-foreground">Select a conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
}