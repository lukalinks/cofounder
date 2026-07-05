import { Avatar } from "@/components/Avatar";
import type { Profile } from "@/lib/database.types";
import { displayName } from "@/lib/utils";

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-gradient-to-br from-brand-500 to-fuchsia-500 px-6 pb-6 pt-8 text-white">
        <div className="flex items-center gap-4">
          <Avatar
            name={profile.full_name}
            url={profile.avatar_url}
            seed={profile.id}
            size={72}
            className="ring-4 ring-white/30"
          />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">
              {displayName(profile)}
            </h2>
            {profile.headline && (
              <p className="truncate text-sm text-white/90">
                {profile.headline}
              </p>
            )}
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-white/80">
              {profile.role && <span>🧑‍💻 {profile.role}</span>}
              {profile.location && <span>📍 {profile.location}</span>}
              {profile.commitment && <span>⏱️ {profile.commitment}</span>}
              {profile.stage && <span>🚀 {profile.stage}</span>}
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
