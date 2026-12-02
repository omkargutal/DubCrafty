"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { SegmentedControl, type SegmentOption } from "@/components/ui/SegmentedControl";
import { getServerPreference, readPreference, subscribe, writePreference } from "@/lib/theme/theme-store";
import type { ThemePreference } from "@/lib/theme/theme";

const OPTIONS: SegmentOption<ThemePreference>[] = [
  { value: "system", label: "System", icon: <Monitor size={16} />, iconOnlyOnPhone: true },
  { value: "light", label: "Light", icon: <Sun size={16} />, iconOnlyOnPhone: true },
  { value: "dark", label: "Dark", icon: <Moon size={16} />, iconOnlyOnPhone: true },
];

/** Theme is a radio group, not a toggle (Stage 06): three explicit choices, one selected. */
export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, readPreference, getServerPreference);
  return (
    <SegmentedControl
      label="Theme"
      options={OPTIONS}
      value={preference}
      onChange={writePreference}
      wrap={false}
    />
  );
}
