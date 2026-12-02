import styles from "./data.module.css";

export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  return (
    <span className={styles.avatar} role="img" aria-label={name}>
      {initials || "?"}
    </span>
  );
}
