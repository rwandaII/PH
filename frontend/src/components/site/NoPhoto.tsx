/**
 * Stands in for a team member's photo until one is added in the dashboard: a plain light circle
 * with their initials. Nothing decorative, so it reads as "photo still to come".
 */
export function NoPhoto({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      role="img"
      aria-label={`${name} (photo coming soon)`}
      className={`flex aspect-square items-center justify-center rounded-full border border-[#cfe3ee] bg-mist font-display font-semibold text-navy ${className}`}
    >
      <span aria-hidden="true">{initials}</span>
    </span>
  );
}
