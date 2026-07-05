"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message, Profile } from "@/lib/database.types";
import { displayName, timeAgo } from "@/lib/utils";

export function Chat({
  matchId,
  currentUserId,
  other,
  initialMessages,
}: {
  matchId: string;
  currentUserId: string;
  other: Profile;
  initialMessages: Message[];
}) {
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const channel = supabase
      .channel(`messages:${matchId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          const msg = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, matchId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    setDraft("");

    const { data, error } = await supabase
      .from("messages")
      .insert({ match_id: matchId, sender_id: currentUserId, content })
      .select()
      .single();

    if (!error && data) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data]
      );
    } else if (error) {
      setDraft(content);
    }
    setSending(false);
  }

  return (
    <div className="flex h-[calc(100vh-11rem)] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-1 py-4">
        {messages.length === 0 && (
          <div className="mt-10 text-center text-sm text-slate-400">
            This is the start of your conversation with {displayName(other)}.
            <br />
            Break the ice 👋
          </div>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === currentUserId;
          return (
            <div
              key={m.id}
              className={`flex animate-fade-in ${
                mine ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] px-4 py-2.5 text-sm shadow-soft ${
                  mine
                    ? "rounded-2xl rounded-br-md bg-brand-gradient text-white"
                    : "rounded-2xl rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-100"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    mine ? "text-white/70" : "text-slate-400"
                  }`}
                >
                  {timeAgo(m.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={send}
        className="flex items-center gap-2 border-t border-slate-200/70 bg-white/60 p-3 backdrop-blur"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message ${displayName(other)}…`}
          className="input flex-1"
          maxLength={4000}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={sending || !draft.trim()}
        >
          Send
        </button>
      </form>
    </div>
  );
}
