"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Field } from "./Field";
import styles from "./overlays.module.css";

export type SelectOption = {
  value: string;
  label: string;
  /** One line of plain-language purpose under the name. */
  hint?: string;
  /** Technical name in mono (a model id). */
  mono?: string;
  disabled?: boolean;
  /** Why it is unavailable, shown under the name. */
  disabledReason?: string;
};

/**
 * Select-only combobox (ARIA APG): focus stays on the button; options are announced through
 * aria-activedescendant. Arrow keys, Home/End, type-ahead, Enter/Space, Escape. On phones the
 * list becomes a bottom sheet (CSS). Never a native <select> in visible UI (Stage 04).
 */
export function Select({
  label,
  help,
  error,
  required,
  options,
  value,
  onChange,
  placeholder = "Choose…",
}: {
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  options: readonly SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label} help={help} error={error} required={required}>
      {(control) => (
        <SelectControl
          control={control}
          label={label}
          options={options}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      )}
    </Field>
  );
}

function SelectControl({
  control,
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  control: React.ComponentProps<typeof Field>["children"] extends (c: infer C) => unknown ? C : never;
  label: string;
  options: readonly SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const selectedIndex = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(Math.max(selectedIndex, 0));
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  /** Moves to the next enabled option starting at `start`, stepping in `direction`. */
  const move = (start: number, direction: 1 | -1) => {
    const count = options.length;
    for (let i = 0; i < count; i++) {
      const index = (((start + i * direction) % count) + count) % count;
      if (!options[index].disabled) return setActive(index);
    }
  };

  const openList = () => {
    setActive(Math.max(selectedIndex, 0));
    setOpen(true);
  };
  const choose = (index: number) => {
    if (options[index].disabled) return;
    onChange(options[index].value);
    setOpen(false);
    button.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        return move(active + 1, 1);
      case "ArrowUp":
        event.preventDefault();
        return move(active - 1, -1);
      case "Home":
        event.preventDefault();
        return move(0, 1);
      case "End":
        event.preventDefault();
        return move(options.length - 1, -1);
      case "Enter":
      case " ":
        event.preventDefault();
        return choose(active);
      case "Escape":
        event.preventDefault();
        return setOpen(false);
      case "Tab":
        return setOpen(false);
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          clearTimeout(typed.current.timer);
          typed.current.text += event.key.toLowerCase();
          typed.current.timer = setTimeout(() => (typed.current.text = ""), 600);
          const match = options.findIndex(
            (o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text),
          );
          if (match >= 0) setActive(match);
        }
    }
  };

  const current = selectedIndex >= 0 ? options[selectedIndex] : null;
  return (
    <div className={styles.selectWrap} ref={root}>
      <button
        ref={button}
        type="button"
        role="combobox"
        className={styles.selectButton}
        data-placeholder={current ? undefined : true}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={undefined}
        {...control}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span>{current ? current.label : placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <>
          <div className={styles.phoneScrim} onClick={() => setOpen(false)} aria-hidden="true" />
          <ul id={listId} role="listbox" aria-label={label} className={styles.listbox}>
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === selectedIndex}
                aria-disabled={option.disabled || undefined}
                className={styles.option}
                data-active={index === active || undefined}
                data-selected={index === selectedIndex || undefined}
                onPointerMove={() => !option.disabled && setActive(index)}
                onClick={() => choose(index)}
              >
                <span className={styles.optionText}>
                  {option.label}
                  {option.mono && (
                    <span className={`${styles.optionHint} ${styles.optionMono}`}>{option.mono}</span>
                  )}
                  {option.hint && <span className={styles.optionHint}>{option.hint}</span>}
                  {option.disabled && option.disabledReason && (
                    <span className={styles.optionHint}>{option.disabledReason}</span>
                  )}
                </span>
                {index === selectedIndex && <Check size={16} className={styles.check} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
