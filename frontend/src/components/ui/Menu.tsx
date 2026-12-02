"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Ellipsis } from "lucide-react";
import { IconButton } from "./IconButton";
import styles from "./overlays.module.css";

export type MenuItem =
  | { type: "separator" }
  | {
      type?: "item";
      id: string;
      label: string;
      icon?: React.ReactNode;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

/**
 * Actions menu (not values). Arrow keys, Home/End and type-ahead move through items,
 * Escape closes and returns focus to the trigger, Tab closes. Dangerous items are red and
 * should open a confirm dialog, never act immediately.
 */
export function Menu({
  label,
  items,
  align = "end",
}: {
  /** Names the trigger, e.g. "More actions for Product demo". */
  label: string;
  items: readonly MenuItem[];
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });

  const actionable = items
    .map((item, index) => ({ item, index }))
    .filter(
      (x): x is { item: Extract<MenuItem, { id: string }>; index: number } => x.item.type !== "separator",
    );

  const focusAt = (position: number) => {
    const count = actionable.length;
    const target = actionable[((position % count) + count) % count];
    refs.current[target.index]?.focus();
  };

  useEffect(() => {
    if (!open) return;
    focusAt(0);
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus once when opened
  }, [open]);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = actionable.findIndex((x) => refs.current[x.index] === document.activeElement);
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        return focusAt(current + 1);
      case "ArrowUp":
        event.preventDefault();
        return focusAt(current - 1);
      case "Home":
        event.preventDefault();
        return focusAt(0);
      case "End":
        event.preventDefault();
        return focusAt(actionable.length - 1);
      case "Escape":
        event.preventDefault();
        return close(true);
      case "Tab":
        return close(false);
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          clearTimeout(typed.current.timer);
          typed.current.text += event.key.toLowerCase();
          typed.current.timer = setTimeout(() => (typed.current.text = ""), 600);
          const match = actionable.findIndex((x) =>
            x.item.label.toLowerCase().startsWith(typed.current.text),
          );
          if (match >= 0) focusAt(match);
        }
    }
  };

  return (
    <span className={styles.anchor} ref={root}>
      <span
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <IconButton
          ref={trigger}
          label={label}
          icon={<Ellipsis size={18} />}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen((v) => !v)}
        />
      </span>
      {open && (
        <div
          id={id}
          role="menu"
          aria-label={label}
          className={styles.panel}
          data-align={align === "start" ? "start" : undefined}
          onKeyDown={onKeyDown}
        >
          {items.map((item, index) =>
            item.type === "separator" ? (
              <div key={`sep-${index}`} role="separator" className={styles.separator} />
            ) : (
              <button
                key={item.id}
                ref={(el) => {
                  refs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className={styles.item}
                data-danger={item.danger || undefined}
                aria-disabled={item.disabled || undefined}
                onClick={() => {
                  if (item.disabled) return;
                  close(true);
                  item.onSelect();
                }}
              >
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </span>
  );
}
