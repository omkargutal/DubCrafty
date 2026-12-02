import styles from "./feedback.module.css";

/** Determinate when `value` (0-100) is given, otherwise a moving bar. Always named. */
export function ProgressBar({ value, label }: { value?: number; label: string }) {
  const determinate = typeof value === "number";
  const clamped = determinate ? Math.min(100, Math.max(0, value)) : undefined;
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      data-indeterminate={determinate ? undefined : true}
    >
      <span className={styles.progressFill} style={determinate ? { width: `${clamped}%` } : undefined} />
    </div>
  );
}
