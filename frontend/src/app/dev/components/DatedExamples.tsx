"use client";

import { useState } from "react";
import { Avatar, RelativeTime, SpeakerBadge, VideoCard } from "@/components/ui";
import styles from "./gallery.module.css";

const menu = [{ id: "rename", label: "Rename", onSelect: () => {} }];

/** Project cards and "Last edited" examples. Client-only because they depend on the current time. */
export function DatedExamples() {
  const [now] = useState(() => Date.now());
  const ago = (ms: number) => new Date(now - ms).toISOString();
  return (
    <>
      <div className={styles.grid}>
        <VideoCard
          project={{
            id: "p1",
            name: "Product demo",
            durationSeconds: 260,
            status: "processing",
            lastEdited: ago(2 * 60_000),
            languages: ["hi"],
            versionCount: 1,
          }}
          menuItems={menu}
          nextStep={{ kind: "link", label: "View progress", href: "#progress" }}
          progress={{ value: 0.62, message: "Mixing the soundtrack" }}
        />
        <VideoCard
          project={{
            id: "p2",
            name: "Launch announcement",
            durationSeconds: 165,
            status: "completed",
            lastEdited: ago(26 * 3_600_000),
            languages: ["hi", "es", "fr", "de"],
            versionCount: 3,
          }}
          menuItems={menu}
          nextStep={{ kind: "link", label: "View result", href: "#result" }}
        />
        <VideoCard
          project={{
            id: "p3",
            name: "Cooking tutorial",
            durationSeconds: 605,
            status: "failed",
            lastEdited: ago(3 * 86_400_000),
            languages: [],
            versionCount: 0,
          }}
          menuItems={[{ id: "delete", label: "Delete…", danger: true, onSelect: () => {} }]}
          nextStep={{ kind: "action", label: "Retry import", onClick: () => {} }}
        />
      </div>
      <div className={styles.row}>
        <SpeakerBadge n={1} />
        <SpeakerBadge n={2} />
        <SpeakerBadge n={3} />
        <SpeakerBadge n={4} />
        <SpeakerBadge n={5} />
        <SpeakerBadge n={6} />
        <Avatar name="Alex Morgan" />
        <span>
          Last edited <RelativeTime date={ago(5 * 60_000)} showExact />
        </span>
      </div>
    </>
  );
}
