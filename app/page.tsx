import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const features = [
  {
    title: "Build a founder profile",
    body: "Show your skills, the stage you're at, and exactly what you're looking for in a cofounder.",
    icon: "🧩",
  },
  {
    title: "Swipe through founders",
    body: "Browse complementary founders one at a time. Like the ones you'd want to build with.",
    icon: "🔥",
  },
  {
    title: "Match & chat",
    body: "When the interest is mutual, it's a match. Start a conversation and take it from there.",
    icon: "💬",
  },
];

export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/discover");

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-brand-50/40 to-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            ⚡
          </span>
          <span className="text-xl font-bold tracking-tight">Cofoundr</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 pb-16 pt-14 text-center">
        <span className="chip mx-auto">🚀 Find your other half</span>
        <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl">
          Meet the cofounder
          <br />
          <span className="bg-gradient-to-r from-brand-600 to-fuchsia-500 bg-clip-text text-transparent">
            you&apos;ve been looking for
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">
          Cofoundr matches ambitious founders with complementary skills, goals,
          and commitment. Create a profile, swipe, match, and start building.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/signup" className="btn-primary px-6 py-3 text-base">
            Create your profile
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-5 px-6 pb-24 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card p-6 text-left">
            <div className="mb-3 text-3xl">{f.icon}</div>
            <h3 className="text-lg font-semibold">{f.title}</h3>
            <p className="mt-1.5 text-sm text-slate-600">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        Built with Next.js &amp; Supabase.
      </footer>
    </main>
  );
}
