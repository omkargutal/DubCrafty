import { cx } from "@/lib/cx";
import styles from "./feedback.module.css";

/** The brand's equaliser bars as a spinner. Decorative: the parent carries the status text. */
export function EqualiserSpinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span className={cx(styles.eq, className)} style={{ height: size }} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
