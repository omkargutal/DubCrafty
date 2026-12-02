"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { getServerPreference, readPreference, subscribe, writePreference } from "@/lib/theme/theme-store";
import type { ThemePreference } from "@/lib/theme/theme";
import styles from "./ThemeToggle.module.css";

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

/** Theme is a radio group, not a toggle (Stage 06): three explicit choices, one selected. */
export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, readPreference, getServerPreference);

  return (
    <div role="radiogroup" aria-label="Theme" className={styles.group}>
      {OPTIONS.map(({ value, label, Icon }) => (
        <label key={value} className={styles.option} data-checked={preference === value}>
          <input
            type="radio"
            name="theme"
            value={value}
            checked={preference === value}
            onChange={() => writePreference(value)}
            className={styles.input}
          />
          <Icon size={16} aria-hidden="true" />
          <span className={styles.label}>{label}</span>
        </label>
      ))}
    </div>
  );
}
