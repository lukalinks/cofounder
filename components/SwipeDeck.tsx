"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ProfileCard } from "@/components/ProfileCard";
import { Avatar } from "@/components/Avatar";
import type { Profile } from "@/lib/database.types";
import { displayName } from "@/lib/utils";

export function SwipeDeck({
  initialCandidates,
  currentUserId,
}: {
  initialCandidates: Profile[];
  currentUserId: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [cards, setCards] = useState<Profile[]>(initialCandidates);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [match, setMatch] = useState<Profile | null>(null);
  const [leaving, setLeaving] = useState<"like" | "pass" | null>(null);

  const current = cards[index];
  const remaining = cards.length - index;

  const fetchMore = useCallback(async () => {
    const { data } = await supabase.rpc("get_candidates", {
      limit_count: 25,
    });
    if (data && data.length) {
      setCards((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const next = (data as Profile[]).filter((p) => !seen.has(p.id));
        return [...prev, ...next];
      });
    }
  }, [supabase]);

  const swipe = useCallback(
    async (direction: "like" | "pass") => {
      if (!current || busy) return;
      setBusy(true);
      setLeaving(direction);

      const swipee = current;

      const { error } = await supabase.from("swipes").insert({
        swiper_id: currentUserId,
        swipee_id: swipee.id,
        direction,
      });

      if (!error && direction === "like") {
        // The DB trigger creates a match if it's mutual. Check for it.
        const [a, b] =
          currentUserId < swipee.id
            ? [currentUserId, swipee.id]
            : [swipee.id, currentUserId];
        const { data: m } = await supabase
          .from("matches")
          .select("id")
          .eq("user_a", a)
          .eq("user_b", b)
          .maybeSingle();
        if (m) setMatch(swipee);
      }

      // Brief animation, then advance.
      setTimeout(() => {
        setIndex((i) => i + 1);
        setLeaving(null);
        setBusy(false);
      }, 180);

      if (remaining <= 3) void fetchMore();
    },
    [current, busy, supabase, currentUserId, remaining, fetchMore]
  );

  if (!current) {
    return (
      <div className="card mx-auto max-w-md animate-scale-in p-10 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient-soft text-4xl">
          🎉
        </div>
        <h2 className="font-display text-xl font-bold">
          You&apos;re all caught up
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          No more founders to review right now. Check back soon — new people
          join all the time.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={fetchMore} className="btn-secondary">
            Refresh
          </button>
          <Link href="/matches" className="btn-primary">
            View matches
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div
        className={`transition-all duration-200 ${
          leaving === "like"
            ? "translate-x-28 rotate-6 opacity-0"
            : leaving === "pass"
            ? "-translate-x-28 -rotate-6 opacity-0"
            : "animate-scale-in opacity-100"
        }`}
      >
        <ProfileCard profile={current} />
      </div>

      <div className="mt-7 flex items-center justify-center gap-6">
        <button
          onClick={() => swipe("pass")}
          disabled={busy}
          className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-2xl text-slate-400 shadow-soft backdrop-blur transition-all duration-200 hover:scale-110 hover:border-rose-300 hover:text-rose-500 active:scale-95 disabled:opacity-50"
          aria-label="Pass"
        >
          ✕
        </button>
        <button
          onClick={() => swipe("like")}
          disabled={busy}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-3xl text-white shadow-glow transition-all duration-200 hover:scale-110 hover:shadow-glow-lg active:scale-95 disabled:opacity-50"
          aria-label="Like"
        >
          ★
        </button>
      </div>
      <p className="mt-5 text-center text-xs font-medium text-slate-400">
        {remaining} founder{remaining === 1 ? "" : "s"} in your deck
      </p>

      {match && (
        <MatchModal
          me={currentUserId}
          other={match}
          onClose={() => setMatch(null)}
        />
      )}
    </div>
  );
}

function MatchModal({
  other,
  onClose,
}: {
  me: string;
  other: Profile;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm animate-pop overflow-hidden rounded-2xl border border-white/60 bg-white p-8 text-center shadow-glow-lg">
        <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-brand-400/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-fuchsia-400/30 blur-2xl" />
        <div className="relative">
          <p className="gradient-text font-display text-sm font-extrabold uppercase tracking-[0.2em]">
            It&apos;s a match!
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
            You and {displayName(other)} liked each other
          </h2>
          <div className="my-7 flex justify-center">
            <Avatar
              name={other.full_name}
              url={other.avatar_url}
              seed={other.id}
              size={104}
              className="ring-4 ring-brand-100"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/matches" className="btn-primary w-full">
              Send a message
            </Link>
            <button onClick={onClose} className="btn-ghost w-full">
              Keep swiping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
