"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TagInput } from "@/components/TagInput";
import type { Profile } from "@/lib/database.types";
import {
  COMMITMENTS,
  INDUSTRY_SUGGESTIONS,
  LOOKING_FOR_SUGGESTIONS,
  ROLES,
  SKILL_SUGGESTIONS,
  STAGES,
} from "@/lib/constants";

export function ProfileForm({
  profile,
  mode,
}: {
  profile: Profile;
  mode: "onboarding" | "edit";
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: profile.full_name ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    role: profile.role ?? "",
    location: profile.location ?? "",
    commitment: profile.commitment ?? "",
    stage: profile.stage ?? "",
    linkedin_url: profile.linkedin_url ?? "",
    website_url: profile.website_url ?? "",
    skills: profile.skills ?? [],
    industries: profile.industries ?? [],
    looking_for: profile.looking_for ?? [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: val }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    if (!form.full_name.trim()) {
      setError("Please add your name.");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name.trim(),
        headline: form.headline.trim() || null,
        bio: form.bio.trim() || null,
        role: form.role || null,
        location: form.location.trim() || null,
        commitment: form.commitment || null,
        stage: form.stage || null,
        linkedin_url: form.linkedin_url.trim() || null,
        website_url: form.website_url.trim() || null,
        skills: form.skills,
        industries: form.industries,
        looking_for: form.looking_for,
        is_onboarded: true,
      })
      .eq("id", profile.id);

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }

    if (mode === "onboarding") {
      router.push("/discover");
      router.refresh();
    } else {
      setSaved(true);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          The basics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input
              className="input"
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
              placeholder="Ada Lovelace"
              required
            />
          </div>
          <div>
            <label className="label">Location</label>
            <input
              className="input"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="San Francisco, CA"
            />
          </div>
        </div>
        <div>
          <label className="label">Headline</label>
          <input
            className="input"
            value={form.headline}
            onChange={(e) => set("headline", e.target.value)}
            placeholder="Technical founder building AI dev tools"
            maxLength={120}
          />
        </div>
        <div>
          <label className="label">About you</label>
          <textarea
            className="input min-h-[120px] resize-y"
            value={form.bio}
            onChange={(e) => set("bio", e.target.value)}
            placeholder="What are you working on? What kind of cofounder are you hoping to meet?"
            maxLength={1000}
          />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Your role & commitment
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Primary role</label>
            <select
              className="input"
              value={form.role}
              onChange={(e) => set("role", e.target.value)}
            >
              <option value="">Select…</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Commitment</label>
            <select
              className="input"
              value={form.commitment}
              onChange={(e) => set("commitment", e.target.value)}
            >
              <option value="">Select…</option>
              {COMMITMENTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Stage</label>
            <select
              className="input"
              value={form.stage}
              onChange={(e) => set("stage", e.target.value)}
            >
              <option value="">Select…</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Skills & interests
        </h2>
        <div>
          <label className="label">Your skills</label>
          <TagInput
            value={form.skills}
            onChange={(v) => set("skills", v)}
            suggestions={SKILL_SUGGESTIONS}
            placeholder="Add a skill"
          />
        </div>
        <div>
          <label className="label">Industries you&apos;re into</label>
          <TagInput
            value={form.industries}
            onChange={(v) => set("industries", v)}
            suggestions={INDUSTRY_SUGGESTIONS}
            placeholder="Add an industry"
          />
        </div>
        <div>
          <label className="label">What you&apos;re looking for</label>
          <TagInput
            value={form.looking_for}
            onChange={(v) => set("looking_for", v)}
            suggestions={LOOKING_FOR_SUGGESTIONS}
            placeholder="e.g. Technical cofounder"
          />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Links (optional)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">LinkedIn</label>
            <input
              className="input"
              value={form.linkedin_url}
              onChange={(e) => set("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/in/…"
            />
          </div>
          <div>
            <label className="label">Website</label>
            <input
              className="input"
              value={form.website_url}
              onChange={(e) => set("website_url", e.target.value)}
              placeholder="https://…"
            />
          </div>
        </div>
      </section>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading
            ? "Saving…"
            : mode === "onboarding"
            ? "Finish & start matching"
            : "Save changes"}
        </button>
        {saved && (
          <span className="text-sm font-medium text-emerald-600">Saved ✓</span>
        )}
      </div>
    </form>
  );
}
