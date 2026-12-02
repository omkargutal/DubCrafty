"use client";

import { useId, useRef, useState } from "react";
import styles from "./navigation.module.css";

export type TabItem = { id: string; label: string; content: React.ReactNode; badge?: React.ReactNode };

/** Roving tabindex: arrows (and Home/End) move between tabs, Tab leaves the list. */
export function Tabs({
  label,
  tabs,
  value,
  onValueChange,
  defaultValue,
}: {
  label: string;
  tabs: readonly TabItem[];
  value?: string;
  onValueChange?: (id: string) => void;
  defaultValue?: string;
}) {
  const base = useId();
  const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.id);
  const current = value ?? internal;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (id: string) => {
    setInternal(id);
    onValueChange?.(id);
  };
  const focusTab = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    refs.current[next]?.focus();
    select(tabs[next].id);
  };

  return (
    <div>
      <div role="tablist" aria-label={label} className={styles.tablist}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${tab.id}`}
            aria-selected={tab.id === current}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={tab.id === current ? 0 : -1}
            className={styles.tab}
            onClick={() => select(tab.id)}
            onKeyDown={(event) => {
              const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[
                event.key
              ];
              if (target === undefined) return;
              event.preventDefault();
              focusTab(target);
            }}
          >
            {tab.label}
            {tab.badge}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={tab.id !== current}
          tabIndex={0}
          className={styles.panel}
        >
          {tab.id === current && tab.content}
        </div>
      ))}
    </div>
  );
}
