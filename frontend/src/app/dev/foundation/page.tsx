import type { Metadata } from "next";
import { notFound } from "next/navigation";
import styles from "./foundation.module.css";

export const metadata: Metadata = { title: "Foundation" };

const COLOUR_TOKENS = [
  "bg",
  "surface",
  "raised",
  "overlay",
  "border",
  "border-control",
  "text",
  "text-muted",
  "brand",
  "brand-hover",
  "success",
  "warning",
  "danger",
  "info",
  "success-bg",
  "warning-bg",
  "danger-bg",
  "info-bg",
  "selection",
] as const;

const SPEAKERS = [1, 2, 3, 4, 5, 6] as const;

const TYPE_SCALE = [
  { name: "display", cls: styles.tDisplay },
  { name: "h1", cls: styles.tH1 },
  { name: "h2", cls: styles.tH2 },
  { name: "h3", cls: styles.tH3 },
  { name: "body", cls: styles.tBody },
  { name: "sm", cls: styles.tSm },
  { name: "caption", cls: styles.tCaption },
  { name: "mono", cls: styles.tMono },
] as const;

const SPACING = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20] as const;

/** Development-only reference for tokens, fonts and themes. Not part of the product. */
export default function FoundationPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SHOW_DEV_PAGES !== "1") {
    notFound();
  }

  return (
    <div className={styles.page}>
      <h1>Foundation</h1>
      <p className="muted">
        Design tokens, type and spacing rendered from tokens.css. Switch theme in the top bar.
      </p>

      <h2>Colour tokens</h2>
      <ul className={styles.swatches}>
        {COLOUR_TOKENS.map((t) => (
          <li key={t} className={styles.swatch}>
            <span className={styles.chip} style={{ background: `var(--${t})` }} aria-hidden="true" />
            <span className="mono">--{t}</span>
          </li>
        ))}
      </ul>

      <h3 className={styles.sub}>Speakers</h3>
      <ul className={styles.speakers}>
        {SPEAKERS.map((n) => (
          <li key={n} className={styles.badge} style={{ background: `var(--speaker-${n})` }}>
            S{n}
          </li>
        ))}
      </ul>

      <h2>Typography</h2>
      <ul className={styles.type}>
        {TYPE_SCALE.map(({ name, cls }) => (
          <li key={name}>
            <span className="mono muted">{name}</span>
            <span className={cls}>Dub it. Keep it yours. 00:01:12.480</span>
          </li>
        ))}
        <li>
          <span className="mono muted">script-indic</span>
          <span lang="hi" className={styles.tIndic}>
            आपकी आवाज़, आपकी भाषा में।
          </span>
        </li>
      </ul>

      <h2>Spacing</h2>
      <ul className={styles.spacing}>
        {SPACING.map((n) => (
          <li key={n}>
            <span className="mono">space-{n}</span>
            <span className={styles.bar} style={{ width: `var(--space-${n})` }} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  );
}
