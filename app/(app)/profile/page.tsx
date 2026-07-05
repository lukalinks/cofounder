import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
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

  if (!profile) redirect("/onboarding");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Your profile</h1>
        <p className="mt-1 text-slate-500">
          Keep it fresh — this is what potential cofounders see.
        </p>
      </div>
      <ProfileForm profile={profile} mode="edit" />
    </div>
  );
}
