"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./Tooltip.module.css";

/**
 * Names an icon-only control or explains a disabled one. Shows on hover and on focus (never
 * hover-only), after a short delay, and closes with Escape. It never holds essential information.
 */
export function Tooltip({ content, children }: { content: string; children: React.ReactElement }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  return (
    <span
      className={styles.wrap}
      onMouseEnter={() => show(500)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {children}
      <span id={id} role="tooltip" className={styles.tip} data-open={open || undefined}>
        {content}
      </span>
    </span>
  );
}
