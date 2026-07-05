import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const features = [
  {
    title: "Build a founder profile",
    body: "Show your skills, the stage you're at, and exactly what you're looking for in a cofounder.",
    icon: "🧩",
    tint: "from-indigo-500 to-violet-500",
  },
  {
    title: "Swipe through founders",
    body: "Browse complementary founders one at a time. Like the ones you'd want to build with.",
    icon: "🔥",
    tint: "from-fuchsia-500 to-pink-500",
  },
  {
    title: "Match & chat",
    body: "When the interest is mutual, it's a match. Start a conversation and take it from there.",
    icon: "💬",
    tint: "from-violet-500 to-purple-500",
  },
];

const steps = [
  { n: "01", title: "Create your profile", body: "Tell founders who you are, what you bring, and what you need." },
  { n: "02", title: "Swipe your deck", body: "Review curated founders and like the ones you vibe with." },
  { n: "03", title: "Match & build", body: "Mutual likes unlock a chat. Meet, align, and start building." },
];

export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/discover");

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* decorative background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-24 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl animate-float" />
        <div className="absolute -right-24 top-32 h-[28rem] w-[28rem] rounded-full bg-fuchsia-400/25 blur-3xl animate-float-slow" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl animate-float" />
      </div>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-lg text-white shadow-glow">
            ⚡
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Cofoundr
          </span>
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

      <section className="mx-auto max-w-3xl px-6 pb-20 pt-16 text-center sm:pt-24">
        <span className="chip mx-auto animate-fade-in border-white/60 bg-white/70 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Now matching founders worldwide
        </span>
        <h1 className="mt-7 font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-7xl">
          Meet the cofounder
          <br />
          <span className="gradient-text bg-[length:200%_auto] animate-gradient-move">
            you&apos;ve been looking for
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
          Cofoundr matches ambitious founders with complementary skills, goals,
          and commitment. Create a profile, swipe, match, and start building.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="btn-primary px-7 py-3.5 text-base">
            Create your profile →
          </Link>
          <Link href="/login" className="btn-secondary px-7 py-3.5 text-base">
            I already have an account
          </Link>
        </div>
        <div className="mt-8 flex items-center justify-center gap-6 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="text-base">🔒</span> Secure by default
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-base">⚡</span> Realtime chat
          </span>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-5 px-6 pb-20 sm:grid-cols-3">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="card group p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div
              className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.tint} text-2xl shadow-soft transition-transform duration-300 group-hover:scale-110`}
            >
              {f.icon}
            </div>
            <h3 className="font-display text-lg font-bold">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {f.body}
            </p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="card overflow-hidden p-8 sm:p-10">
          <div className="mb-8 text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-slate-600">
              Three steps to your next co-founder.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="relative">
                <span className="font-display text-4xl font-extrabold text-transparent [-webkit-text-stroke:1.5px_theme(colors.brand.200)]">
                  {s.n}
                </span>
                <h3 className="mt-2 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70 py-8 text-center text-sm text-slate-500">
        Built with Next.js &amp; Supabase.
      </footer>
    </main>
  );
}
