"use client";

import { useEffect, useState } from "react";
import { formatExactDateTime, formatRelativeTime } from "@/lib/domain";

/**
 * "Last edited" wording: Just now, 5 minutes ago, Yesterday... The exact date and time is on hover
 * (title) and, with `showExact`, in plain secondary text so touch and keyboard users can read it too.
 * It reads the viewer's clock only after mounting, then refreshes every 30 seconds.
 */
export function RelativeTime({ date, showExact }: { date: Date | string | number; showExact?: boolean }) {
  const [now, setNow] = useState<Date | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start ticking only on the client
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const iso = new Date(date).toISOString();
  const exact = formatExactDateTime(date);
  return (
    <>
      <time dateTime={iso} title={exact} suppressHydrationWarning>
        {/* Until the component mounts in the browser the text is the stable ISO date: the clock is never read
            during server prerendering, so no stale "now" is baked into the page. */}
        {now === undefined ? iso.slice(0, 10) : formatRelativeTime(date, now)}
      </time>
      {showExact && <span className="muted"> ({exact})</span>}
    </>
  );
}
