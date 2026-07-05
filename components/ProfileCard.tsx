import { Avatar } from "@/components/Avatar";
import type { Profile } from "@/lib/database.types";
import { displayName } from "@/lib/utils";

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <div className="card overflow-hidden shadow-card">
      <div className="relative overflow-hidden bg-brand-gradient px-6 pb-7 pt-9 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-black/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <Avatar
            name={profile.full_name}
            url={profile.avatar_url}
            seed={profile.id}
            size={76}
            className="ring-4 ring-white/40"
          />
          <div className="min-w-0">
            <h2 className="truncate font-display text-2xl font-bold tracking-tight">
              {displayName(profile)}
            </h2>
            {profile.headline && (
              <p className="truncate text-sm text-white/90">
                {profile.headline}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {profile.role && <MetaPill>🧑‍💻 {profile.role}</MetaPill>}
              {profile.location && <MetaPill>📍 {profile.location}</MetaPill>}
              {profile.commitment && <MetaPill>⏱️ {profile.commitment}</MetaPill>}
              {profile.stage && <MetaPill>🚀 {profile.stage}</MetaPill>}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        {profile.bio && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {profile.bio}
          </p>
        )}

        {profile.skills.length > 0 && (
          <TagRow label="Skills" tags={profile.skills} />
        )}
        {profile.industries.length > 0 && (
          <TagRow label="Industries" tags={profile.industries} />
        )}
        {profile.looking_for.length > 0 && (
          <TagRow label="Looking for" tags={profile.looking_for} />
        )}

        {(profile.linkedin_url || profile.website_url) && (
          <div className="flex flex-wrap gap-3 pt-1 text-sm">
            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-600 hover:underline"
              >
                LinkedIn ↗
              </a>
            )}
            {profile.website_url && (
              <a
                href={profile.website_url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-600 hover:underline"
              >
                Website ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MetaPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 font-medium text-white/95 backdrop-blur-sm">
      {children}
    </span>
  );
}

function TagRow({ label, tags }: { label: string; tags: string[] }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
