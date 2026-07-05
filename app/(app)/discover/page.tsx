import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SwipeDeck } from "@/components/SwipeDeck";
import type { Profile } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: candidates } = await supabase.rpc("get_candidates", {
    limit_count: 25,
  });

  return (
    <div>
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold">Discover cofounders</h1>
        <p className="mt-1 text-slate-500">
          Star the founders you&apos;d love to build with.
        </p>
      </div>
      <SwipeDeck
        initialCandidates={(candidates as Profile[]) ?? []}
        currentUserId={user.id}
      />
    </div>
  );
}
