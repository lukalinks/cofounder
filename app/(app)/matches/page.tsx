import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import type { Message, Profile } from "@/lib/database.types";
import { displayName, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: matches } = await supabase
    .from("matches")
    .select("*")
    .order("created_at", { ascending: false });

  const rows = matches ?? [];

  if (rows.length === 0) {
    return (
      <div>
        <h1 className="mb-6 font-display text-3xl font-bold tracking-tight">
          Your matches
        </h1>
        <div className="card p-10 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient-soft text-4xl">
            🤝
          </div>
          <h2 className="font-display text-xl font-bold">No matches yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep swiping — when someone you liked likes you back, they&apos;ll
            show up here.
          </p>
          <Link href="/discover" className="btn-primary mt-5">
            Discover founders
          </Link>
        </div>
      </div>
    );
  }

  const otherIds = rows.map((m) => (m.user_a === user.id ? m.user_b : m.user_a));

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", otherIds);

  const profileById = new Map<string, Profile>();
  (profiles ?? []).forEach((p) => profileById.set(p.id, p));

  const matchIds = rows.map((m) => m.id);
  const { data: recentMessages } = await supabase
    .from("messages")
    .select("*")
    .in("match_id", matchIds)
    .order("created_at", { ascending: false });

  const lastByMatch = new Map<string, Message>();
  (recentMessages ?? []).forEach((msg) => {
    if (!lastByMatch.has(msg.match_id)) lastByMatch.set(msg.match_id, msg);
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold tracking-tight">
        Your matches
      </h1>
      <div className="card divide-y divide-slate-100 overflow-hidden">
        {rows.map((m) => {
          const otherId = m.user_a === user.id ? m.user_b : m.user_a;
          const other = profileById.get(otherId);
          const last = lastByMatch.get(m.id);
          if (!other) return null;
          return (
            <Link
              key={m.id}
              href={`/matches/${m.id}`}
              className="flex items-center gap-4 p-4 transition hover:bg-brand-50/50"
            >
              <Avatar
                name={other.full_name}
                url={other.avatar_url}
                seed={other.id}
                size={52}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold">
                    {displayName(other)}
                  </p>
                  <span className="shrink-0 text-xs text-slate-400">
                    {timeAgo(last?.created_at ?? m.created_at)}
                  </span>
                </div>
                <p className="truncate text-sm text-slate-500">
                  {last
                    ? `${last.sender_id === user.id ? "You: " : ""}${
                        last.content
                      }`
                    : other.headline || "Say hi 👋"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
