const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;

/**
 * "Last edited" wording (decided 2 Dec 2026): Just now, 5 minutes ago, Yesterday, 3 days ago.
 * Days are calendar days in the viewer's time zone, so 23:50 yesterday is "Yesterday" at 00:10.
 */
export function formatRelativeTime(date: Date | string | number, now: Date = new Date()): string {
  const then = new Date(date);
  const diff = now.getTime() - then.getTime();
  if (diff < MINUTE) return "Just now"; // also covers small clock differences (a time slightly in the future)
  if (diff < HOUR) return plural(Math.floor(diff / MINUTE), "minute");

  const days = Math.round((startOfDay(now) - startOfDay(then)) / 86_400_000);
  if (days === 0) return plural(Math.floor(diff / HOUR), "hour");
  if (days === 1) return "Yesterday";
  if (days < 7) return plural(days, "day");
  if (days < 30) return plural(Math.floor(days / 7), "week");
  return then.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** Exact date and time for hover or secondary details. */
export function formatExactDateTime(date: Date | string | number): string {
  return new Date(date).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
