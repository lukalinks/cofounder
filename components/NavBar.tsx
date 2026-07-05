"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "./SignOutButton";

const links = [
  { href: "/discover", label: "Discover" },
  { href: "/matches", label: "Matches" },
  { href: "/profile", label: "Profile" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <Link href="/discover" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
            ⚡
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            Cofoundr
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map((l) => {
            const active =
              pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-brand-gradient text-white shadow-glow"
                    : "text-slate-600 hover:bg-slate-900/5"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <div className="ml-2 hidden sm:block">
            <SignOutButton />
          </div>
        </nav>
      </div>
    </header>
  );
}
