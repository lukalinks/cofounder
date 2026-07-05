import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { Chat } from "@/components/Chat";
import type { Message } from "@/lib/database.types";
import { displayName } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ChatPage({
  params,
}: {
  params: { matchId: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: match } = await supabase
    .from("matches")
    .select("*")
    .eq("id", params.matchId)
    .maybeSingle();

  // RLS ensures the row only returns if the user is a member.
  if (!match) notFound();

  const otherId = match.user_a === user.id ? match.user_b : match.user_a;

  const { data: other } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", otherId)
    .single();

  if (!other) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("match_id", match.id)
    .order("created_at", { ascending: true });

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Link
          href="/matches"
          className="btn-ghost -ml-2 px-2 text-slate-500"
          aria-label="Back to matches"
        >
          ←
        </Link>
        <Avatar
          name={other.full_name}
          url={other.avatar_url}
          seed={other.id}
          size={44}
        />
        <div>
          <p className="font-semibold leading-tight">{displayName(other)}</p>
          {other.headline && (
            <p className="text-xs text-slate-500">{other.headline}</p>
          )}
        </div>
      </div>

      <div className="card px-4">
        <Chat
          matchId={match.id}
          currentUserId={user.id}
          other={other}
          initialMessages={(messages as Message[]) ?? []}
        />
      </div>
    </div>
  );
}
