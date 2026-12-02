import { BrandMark } from "@/components/shell/BrandMark";
import styles from "./feedback.module.css";

type StateProps = {
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
};

/** Illustration-free (Stage 04): the muted brand mark, one sentence, one primary action. */
export function EmptyState({ title, children, actions }: StateProps) {
  return (
    <section className={styles.state} aria-label={title}>
      <span style={{ opacity: 0.35 }}>
        <BrandMark size={40} />
      </span>
      <h2>{title}</h2>
      {children && <p className={styles.stateText}>{children}</p>}
      {actions && <div className={styles.stateActions}>{actions}</div>}
    </section>
  );
}

/** Says what happened, what is safe and what to do next. Raw codes go behind "Details". */
export function ErrorState({ title, children, actions, details }: StateProps & { details?: string }) {
  return (
    <section className={styles.state} role="alert">
      <h2>{title}</h2>
      {children && <p className={styles.stateText}>{children}</p>}
      {actions && <div className={styles.stateActions}>{actions}</div>}
      {details && (
        <details className={styles.details}>
          <summary>Details</summary>
          <code>{details}</code>
        </details>
      )}
    </section>
  );
}
