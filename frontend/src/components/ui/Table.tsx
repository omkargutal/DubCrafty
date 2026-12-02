"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import styles from "./navigation.module.css";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  /** Numbers align right in tabular mono. */
  align?: "start" | "end";
  sortable?: boolean;
};

export type SortState = { key: string; direction: "ascending" | "descending" } | null;

/**
 * For comparing values (sync report, model catalog). Real table semantics with a caption,
 * `aria-sort`, and a stacked card layout on phones (labels come from the column headers).
 */
export function Table<T>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  empty,
}: {
  caption: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  empty?: React.ReactNode;
}) {
  const toggle = (key: string) => {
    if (!onSortChange) return;
    if (sort?.key !== key) return onSortChange({ key, direction: "ascending" });
    if (sort.direction === "ascending") return onSortChange({ key, direction: "descending" });
    onSortChange(null);
  };

  return (
    <div className={styles.tableWrap} role="region" aria-label={caption} tabIndex={0}>
      <table className={styles.table}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => {
              const active = sort?.key === col.key ? sort.direction : undefined;
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={col.sortable ? (active ?? "none") : undefined}
                  data-align={col.align}
                >
                  {col.sortable ? (
                    <button type="button" className={styles.sortButton} onClick={() => toggle(col.key)}>
                      {col.header}
                      {active === "ascending" ? (
                        <ArrowUp size={12} aria-hidden="true" />
                      ) : active === "descending" ? (
                        <ArrowDown size={12} aria-hidden="true" />
                      ) : (
                        <ChevronsUpDown size={12} aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{empty ?? "Nothing to show."}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((col) => (
                  <td key={col.key} data-label={col.header} data-align={col.align}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
