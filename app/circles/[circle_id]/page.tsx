"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Users, ChevronLeft, Send } from "lucide-react";
import { ErrorNote } from "@/app/circles/components/ui";
import { cn } from "@/lib/utils";
import { useConversationMessages, type MessageRow } from "@/app/circles/components/useConversationMessages";

type CircleMember = {
  user_id: string;
  display_name: string | null;
  username: string | null;
  country_code: string | null;
};

type Conversation = {
  id: string;
  title: string | null;
  created_at: string;
};

export default function CircleDetailPage() {
  const router = useRouter();
  const params = useParams<{ circle_id: string }>();
  const circleId = params.circle_id;
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [members, setMembers] = useState<CircleMember[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [me, setMe] = useState<string | null>(null);
  const realtimeMessages = useConversationMessages({ conversationId: conversation?.id ?? null, messages, me });

  // Check auth status first (logged-out users should be redirected, not see error screens)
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
        const res = await fetch(`/api/circles/${circleId}/conversation`, { cache: "no-store" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Could not load circle");
        }
        const data = await res.json() as { conversation: Conversation };
        if (!cancelled) {
          setConversation(data.conversation);
        }

        // Load members
        const membersRes = await fetch(`/api/circles/${circleId}/members`, { cache: "no-store" });
        if (membersRes.ok) {
          const membersData = await membersRes.json() as { members: CircleMember[] };
          if (!cancelled) {
            setMembers(membersData.members ?? []);
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [circleId, router]);

  // Load messages when conversation is ready
  useEffect(() => {
    if (!conversation?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/messages/${conversation.id}`, { cache: "no-store" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Could not load messages");
        }
        const data = await res.json() as { messages: MessageRow[]; me: string };
        if (!cancelled) {
          setMessages(data.messages ?? []);
          setMe(data.me ?? null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Something went wrong");
      }
    })();
    return () => { cancelled = true; };
  }, [conversation?.id]);

  const handleSend = useCallback(async (content: string) => {
    if (!conversation?.id || !content.trim()) return;

    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: conversation.id, content: content.trim() }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      // Alert instead of full-page error
      alert(err.error ?? "Could not send message");
    }
  }, [conversation?.id]);

  const submitForm = () => {
    const form = formRef.current;
    if (!form || !conversation?.id) return;
    const input = form.elements.namedItem("content") as HTMLTextAreaElement | null;
    const value = input?.value.trim();
    if (value) {
      handleSend(value);
      if (input) input.value = "";
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <p className="text-sm text-muted-foreground text-center">Loading circle…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4">
        <ErrorNote>{error}</ErrorNote>
      </div>
    );
  }

  const activeMessages = realtimeMessages;

  return (
    <div className="flex flex-col h-[600px] w-full max-w-4xl mx-auto border border-border rounded-2xl overflow-hidden">
      {/* Header with members */}
      <div className="border-b border-border p-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-foreground hover:text-primary mb-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="text-lg font-semibold text-foreground">
          {conversation?.title ?? "Circle Chat"}
        </h1>
        <div className="flex items-center gap-2 mt-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {members.length} member{members.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Body: members sidebar + messages side by side */}
      <div className="flex flex-1 min-h-0">
      {/* Members sidebar (desktop) */}
      <div className="hidden sm:block sm:w-64 border-r border-border bg-muted/20 overflow-y-auto p-3 shrink-0">
        <h2 className="text-xs font-medium text-foreground mb-2">Members</h2>
        <div className="space-y-1.5">
          {members.map((member) => (
            <div key={member.user_id} className="flex items-center gap-2 text-xs">
              <span className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                {member.display_name?.[0]?.toUpperCase() ?? member.username?.[0]?.toUpperCase() ?? "?"}
              </span>
              <span className="text-foreground">{member.display_name ?? member.username}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeMessages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-xs text-muted-foreground">No messages yet. Start a conversation!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeMessages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex items-end gap-2 px-2",
                    m.author_id === me ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs whitespace-pre-wrap break-words max-w-[70%]",
                      m.author_id === me
                        ? "bg-foreground text-background"
                        : "bg-muted text-foreground border border-border/60"
                    )}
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

        {/* Message input */}
        <form ref={formRef} onSubmit={(e) => { e.preventDefault(); submitForm(); }} className="flex items-end gap-2 border-t border-border p-3">
          <textarea
            name="content"
            placeholder="Type a message…"
            className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitForm();
              }
            }}
          />
          <button
            type="submit"
            disabled={!conversation?.id || loading}
            className={cn(
              "inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium transition-colors",
              "border border-transparent bg-foreground text-background hover:bg-foreground/90",
              "disabled:opacity-50 disabled:pointer-events-none"
            )}
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}