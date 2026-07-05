import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-brand-400/25 blur-3xl animate-float" />
        <div className="absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-400/20 blur-3xl animate-float-slow" />
      </div>
      <Suspense fallback={<div className="text-slate-400">Loading…</div>}>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
