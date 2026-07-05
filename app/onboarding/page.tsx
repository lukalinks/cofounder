import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/ProfileForm";
import { SignOutButton } from "@/components/SignOutButton";

export default async function OnboardingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    // Profile row is created by a trigger; if missing, something is off.
    redirect("/login");
  }

  // Already onboarded users can edit from /profile instead.
  if (profile.is_onboarded) redirect("/discover");

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
              ⚡
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">
              Cofoundr
            </span>
          </div>
          <SignOutButton />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Set up your founder profile
          </h1>
          <p className="mt-1 text-slate-500">
            This is what other founders will see. You can edit it any time from{" "}
            <Link href="/profile" className="text-brand-600">
              your profile
            </Link>
            .
          </p>
        </div>
        <ProfileForm profile={profile} mode="onboarding" />
      </div>
    </main>
  );
}
