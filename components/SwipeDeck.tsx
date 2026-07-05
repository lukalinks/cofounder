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
      <div className="card mx-auto max-w-md p-10 text-center">
        <div className="mb-3 text-4xl">🎉</div>
        <h2 className="text-lg font-semibold">You&apos;re all caught up</h2>
        <p className="mt-1 text-sm text-slate-500">
          No more founders to review right now. Check back soon — new people
          join all the time.
        </p>
        <div className="mt-5 flex justify-center gap-3">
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
        className={`transition duration-200 ${
          leaving === "like"
            ? "translate-x-24 rotate-6 opacity-0"
            : leaving === "pass"
            ? "-translate-x-24 -rotate-6 opacity-0"
            : "opacity-100"
        }`}
      >
        <ProfileCard profile={current} />
      </div>

      <div className="mt-6 flex items-center justify-center gap-6">
        <button
          onClick={() => swipe("pass")}
          disabled={busy}
          className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-white text-2xl shadow-sm transition hover:scale-105 hover:border-rose-300 hover:text-rose-500 disabled:opacity-50"
          aria-label="Pass"
        >
          ✕
        </button>
        <button
          onClick={() => swipe("like")}
          disabled={busy}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-3xl text-white shadow-lg transition hover:scale-105 disabled:opacity-50"
          aria-label="Like"
        >
          ★
        </button>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="card w-full max-w-sm animate-pop p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
          It&apos;s a match!
        </p>
        <h2 className="mt-1 text-2xl font-bold">
          You and {displayName(other)} liked each other
        </h2>
        <div className="my-6 flex justify-center">
          <Avatar
            name={other.full_name}
            url={other.avatar_url}
            seed={other.id}
            size={96}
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
  );
}
