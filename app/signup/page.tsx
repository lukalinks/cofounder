import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-slate-400">Loading…</div>}>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
