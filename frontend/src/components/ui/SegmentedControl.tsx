"use client";

import { useId } from "react";
import styles from "./inputs.module.css";

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
  /** A small count shown after the label (filters). */
  count?: number;
  /** Hide the label on phones, keeping it for assistive tech (icon-only segments). */
  iconOnlyOnPhone?: boolean;
};

/**
 * One choice from a few, built on native radio inputs: arrow keys move, Space/arrows select,
 * and it is announced as a radio group. Used for Original/Dubbed, Lines/Timeline, status filters, theme.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
  wrap = true,
}: {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "md" | "lg";
  /** Let the segments wrap onto several lines (filters). Compact controls such as the theme switch should not. */
  wrap?: boolean;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={styles.segmented}
      data-size={size}
      data-nowrap={wrap ? undefined : true}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={styles.segment}
          data-checked={value === option.value}
          data-icon={option.iconOnlyOnPhone || undefined}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.icon && <span aria-hidden="true">{option.icon}</span>}
          <span className={option.iconOnlyOnPhone ? styles.hideLabelOnPhone : undefined}>{option.label}</span>
          {option.count !== undefined && <span className={styles.segmentCount}>{option.count}</span>}
        </label>
      ))}
    </div>
  );
}
