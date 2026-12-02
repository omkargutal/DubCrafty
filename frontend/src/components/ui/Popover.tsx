"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./overlays.module.css";

/**
 * Small non-modal explanation anchored to a trigger (metric help, model details).
 * Escape closes it and returns focus; clicking elsewhere closes it.
 */
export function Popover({
  label,
  trigger,
  children,
  align = "start",
}: {
  /** Names the popover for assistive tech. */
  label: string;
  /** The visible trigger content (text or an icon). */
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  return (
    <span
      className={styles.anchor}
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        aria-label={label}
        className={styles.popoverTrigger}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </button>
      {open && (
        <div id={id} role="dialog" aria-label={label} className={styles.panel} data-align={align}>
          <div className={styles.popoverBody}>{children}</div>
        </div>
      )}
    </span>
  );
}
