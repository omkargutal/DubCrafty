import styles from "./data.module.css";

/** Speaker identity is colour AND number, so colour-blind users can tell speakers apart. */
export function SpeakerBadge({ n }: { n: 1 | 2 | 3 | 4 | 5 | 6 }) {
  return (
    <span
      className={styles.speaker}
      style={{ background: `var(--speaker-${n})` }}
      aria-label={`Speaker ${n}`}
    >
      S{n}
    </span>
  );
}
