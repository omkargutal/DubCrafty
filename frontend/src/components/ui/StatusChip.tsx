import { CircleCheck, Info, Lock, OctagonX, TriangleAlert } from "lucide-react";
import { JOB_STATUS_META, type JobStatus, type StatusTone } from "@/lib/domain";
import { EqualiserSpinner } from "./EqualiserSpinner";
import styles from "./feedback.module.css";

export type ChipTone = StatusTone | "locked";

const ICONS: Partial<Record<ChipTone, React.ReactNode>> = {
  success: <CircleCheck size={14} />,
  attention: <TriangleAlert size={14} />,
  error: <OctagonX size={14} />,
  info: <Info size={14} />,
  locked: <Lock size={14} />,
  working: <EqualiserSpinner size={12} />,
};

/**
 * Status is always colour + a distinct shape icon + a word, never colour alone (Stage 04).
 * `neutral` has no icon; use it for plain labels such as a language or a version.
 */
export function StatusChip({ tone = "neutral", children }: { tone?: ChipTone; children: React.ReactNode }) {
  const icon = ICONS[tone];
  return (
    <span className={styles.chip} data-tone={tone === "locked" ? "neutral" : tone}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

/** A chip for an overall job status, using the agreed names (Draft, Review Required, ...). */
export function JobStatusChip({ status, detail }: { status: JobStatus; detail?: string }) {
  const meta = JOB_STATUS_META[status];
  return (
    <StatusChip tone={meta.tone}>
      {meta.label}
      {detail ? ` ${detail}` : ""}
    </StatusChip>
  );
}
