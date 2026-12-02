import Link from "next/link";
import styles from "./data.module.css";

/** A number with a plain label. Becomes a link or button when it leads somewhere (e.g. a filtered list). */
export function StatCard({
  label,
  value,
  href,
  onClick,
}: {
  label: string;
  value: React.ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </>
  );
  if (href) {
    return (
      <Link className={styles.stat} href={href}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={styles.stat} onClick={onClick}>
        {content}
      </button>
    );
  }
  return <div className={styles.stat}>{content}</div>;
}
