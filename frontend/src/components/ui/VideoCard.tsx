import Link from "next/link";
import { JOB_STATUS_META, languageName, type JobStatus } from "@/lib/domain";
import { Button, ButtonLink } from "./Button";
import { Card } from "./Card";
import { JobStatusChip, StatusChip } from "./StatusChip";
import { ProgressBar } from "./ProgressBar";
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
};

/** The next step: a link when it is navigation, an action when it does something (Retry import). */
export type CardNextStep =
  | { kind: "link"; label: string; href: string }
  | { kind: "action"; label: string; onClick: () => void; loading?: boolean };

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * One link target (the name stretches over the card); the next-step control and the menu sit above it.
 * "Last edited" is relative with the exact time on hover.
 */
export function VideoCard({
  project,
  menuItems,
  nextStep,
  progress,
  headingLevel = 3,
}: {
  /** Heading level for the project name, so it nests correctly under the page's own headings. */
  headingLevel?: 2 | 3;
  project: ProjectSummary;
  menuItems: readonly MenuItem[];
  nextStep: CardNextStep;
  /** A running job: shown as a named progress bar with its plain-language message. */
  progress?: { value: number; message: string };
}) {
  const Heading = `h${headingLevel}` as const;
  const href = `/projects/${project.id}`;
  const shown = project.languages.slice(0, 3);
  const extra = project.languages.length - shown.length;
  return (
    <Card as="article" interactive className={styles.video} error={project.status === "failed"}>
      <div className={styles.thumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- engine thumbnails, not optimisable by Next */}
        {project.thumbnailUrl && <img src={project.thumbnailUrl} alt="" />}
        {project.durationSeconds > 0 && (
          <span className={styles.duration}>{formatDuration(project.durationSeconds)}</span>
        )}
      </div>
      <div className={styles.videoHead}>
        <div className={styles.videoText}>
          <Heading className={styles.videoName} title={project.name}>
            <Link href={href}>
              {project.name}
              <span className="sr-only">, {JOB_STATUS_META[project.status].label}</span>
            </Link>
          </Heading>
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
      {progress && (
        <div className={styles.videoProgress}>
          <span className={styles.videoMeta}>{progress.message}</span>
          <ProgressBar
            label={`${project.name}: ${progress.message}`}
            value={Math.round(progress.value * 100)}
          />
        </div>
      )}
      <span className={styles.videoAction}>
        {nextStep.kind === "link" ? (
          <ButtonLink href={nextStep.href} fullWidth>
            {nextStep.label}
          </ButtonLink>
        ) : (
          <Button fullWidth onClick={nextStep.onClick} loading={nextStep.loading ?? false}>
            {nextStep.label}
          </Button>
        )}
      </span>
    </Card>
  );
}
