import Link from "next/link";
import { JOB_STATUS_META, languageName, type JobStatus } from "@/lib/domain";
import { ButtonLink } from "./Button";
import { Card } from "./Card";
import { JobStatusChip, StatusChip } from "./StatusChip";
import { RelativeTime } from "./RelativeTime";
import { Menu, type MenuItem } from "./Menu";
import styles from "./navigation.module.css";

export type ProjectSummary = {
  id: string;
  name: string;
  durationSeconds: number;
  thumbnailUrl?: string;
  status: JobStatus;
  lastEdited: string;
  /** Target languages that have at least one version. */
  languages: readonly string[];
  versionCount: number;
  /** The next step for this project's state, e.g. { label: "Review script", href: "..." }. */
  nextStep: { label: string; href: string };
};

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * One link target (the name stretches over the card); the next-step button and the menu sit above it.
 * "Last edited" is relative with the exact time on hover.
 */
export function VideoCard({
  project,
  menuItems,
}: {
  project: ProjectSummary;
  menuItems: readonly MenuItem[];
}) {
  const href = `/projects/${project.id}`;
  const shown = project.languages.slice(0, 3);
  const extra = project.languages.length - shown.length;
  return (
    <Card as="article" interactive className={styles.video} error={project.status === "failed"}>
      <div className={styles.thumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local engine thumbnails, not optimisable */}
        {project.thumbnailUrl && <img src={project.thumbnailUrl} alt="" />}
        <span className={styles.duration}>{formatDuration(project.durationSeconds)}</span>
      </div>
      <div className={styles.videoHead}>
        <div className={styles.videoText}>
          <h3 className={styles.videoName} title={project.name}>
            <Link href={href}>
              {project.name}
              <span className="sr-only">, {JOB_STATUS_META[project.status].label}</span>
            </Link>
          </h3>
          <div className={styles.videoMeta}>
            Last edited <RelativeTime date={project.lastEdited} />
            {project.versionCount > 0 &&
              ` · ${project.versionCount} ${project.versionCount === 1 ? "version" : "versions"}`}
          </div>
        </div>
        <span className={styles.videoMenu}>
          <Menu label={`More actions for ${project.name}`} items={menuItems} />
        </span>
      </div>
      <div className={styles.videoChips}>
        <JobStatusChip status={project.status} />
        {shown.map((code) => (
          <StatusChip key={code}>{languageName(code)}</StatusChip>
        ))}
        {extra > 0 && <StatusChip>+{extra}</StatusChip>}
      </div>
      <span className={styles.videoAction}>
        <ButtonLink href={project.nextStep.href} fullWidth>
          {project.nextStep.label}
        </ButtonLink>
      </span>
    </Card>
  );
}
