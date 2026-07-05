import { avatarGradient, initials } from "@/lib/utils";

export function Avatar({
  name,
  url,
  seed,
  size = 48,
  className = "",
}: {
  name: string | null;
  url?: string | null;
  seed: string;
  size?: number;
  className?: string;
}) {
  const dimension = { width: size, height: size };

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={name ?? "avatar"}
        style={dimension}
        className={`rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      style={dimension}
      className={`flex items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(
        seed
      )} font-semibold text-white shadow-soft ${className}`}
    >
      <span style={{ fontSize: size * 0.38 }}>{initials(name)}</span>
    </div>
  );
}
