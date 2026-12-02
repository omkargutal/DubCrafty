import { CircleCheck, Info, OctagonX, TriangleAlert } from "lucide-react";
import styles from "./feedback.module.css";

export type BannerTone = "info" | "success" | "warning" | "error";

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: OctagonX,
} as const;

/** Persistent in-page message. Errors use role="alert"; everything else role="status". */
export function Banner({
  tone = "info",
  title,
  children,
  action,
}: {
  tone?: BannerTone;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const Icon = ICONS[tone];
  return (
    <div className={styles.banner} data-tone={tone} role={tone === "error" ? "alert" : "status"}>
      <Icon size={18} className={styles.bannerIcon} aria-hidden="true" />
      <div className={styles.bannerBody}>
        {title && <strong>{title}</strong>} {children}
        {action && <div className={styles.bannerAction}>{action}</div>}
      </div>
    </div>
  );
}
