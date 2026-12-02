"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import {
  ButtonLink,
  Card,
  ErrorState,
  JobStatusChip,
  KeyValueList,
  ProgressBar,
  RelativeTime,
  Skeleton,
  SkeletonRegion,
  StatusChip,
} from "@/components/ui";
import { getProject, isApiError, projectKeys } from "@/lib/api";
import {
  formatBytes,
  groupVersionsByLanguage,
  jobStatusFromState,
  languageName,
  nextStepFor,
  stageLabel,
  stageStates,
  versionLabel,
} from "@/lib/domain";
import styles from "./projects.module.css";

/** Opens one project: what it is, where it stands, its versions per language, and any running job. */
export function ProjectOverview() {
  const { id } = useParams<{ id: string }>();
  const project = useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => getProject(id),
    refetchInterval: (q) => ((q.state.data?.active_jobs?.length ?? 0) > 0 ? 1000 : false),
  });

  if (project.isPending) {
    return (
      <SkeletonRegion label="Loading project">
        <Skeleton width={240} height={32} />
        <Skeleton height={180} />
      </SkeletonRegion>
    );
  }

  if (project.isError) {
    const missing = isApiError(project.error) && project.error.kind === "not_found";
    return (
      <ErrorState
        title={missing ? "That project isn't available" : "Couldn't open the project"}
        actions={
          <ButtonLink href="/projects" variant="primary">
            Back to My projects
          </ButtonLink>
        }
      >
        {missing
          ? "It may have been deleted."
          : isApiError(project.error)
            ? project.error.message
            : "Something went wrong. Try again."}
      </ErrorState>
    );
  }

  const p = project.data;
  const job = p.active_jobs?.[0];
  const step = nextStepFor({ id: p.id, status: p.status, renders: p.renders.length, video: p.video });
  const groups = groupVersionsByLanguage(p.renders);

  return (
    <>
      <Link href="/projects" className={styles.crumb}>
        <ArrowLeft size={16} aria-hidden="true" /> My projects
      </Link>
      <h1>{p.name}</h1>
      <div className={styles.meta}>
        <JobStatusChip status={p.status} />
        <span className="muted">
          Last edited <RelativeTime date={new Date(p.updated * 1000)} showExact />
        </span>
        {step.kind === "link" && <ButtonLink href={step.href}>{step.label}</ButtonLink>}
      </div>

      <div className={styles.overview}>
        <div>
          {job && (
            <Card className={styles.versionGroup}>
              <h2 className={styles.panelTitle}>In progress</h2>
              <p className="muted">{job.message}</p>
              <ProgressBar label={`${p.name}: ${job.message}`} value={Math.round(job.progress * 100)} />
              {job.stages && job.stages.length > 0 && (
                <ol className={styles.stages} aria-label="Job stages">
                  {stageStates(job.stages, job.stage ?? null, jobStatusFromState(job.status)).map((s) => (
                    <li key={s.id}>
                      <StatusChip
                        tone={
                          s.state === "done"
                            ? "success"
                            : s.state === "current"
                              ? "working"
                              : s.state === "failed"
                                ? "error"
                                : "neutral"
                        }
                      >
                        {stageLabel(s.id)}
                      </StatusChip>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}

          <Card className={job ? styles.versionGroup : undefined}>
            <h2 className={styles.panelTitle}>Versions</h2>
            {groups.length === 0 ? (
              <p className="muted">No versions yet. Each dub you create is saved here, per language.</p>
            ) : (
              groups.map((group) => (
                <section
                  key={group.lang}
                  className={styles.versionGroup}
                  aria-label={languageName(group.lang)}
                >
                  <h3>{languageName(group.lang)}</h3>
                  <ul className={styles.versionList}>
                    {group.versions.map((v) => (
                      <li key={v.id} className={styles.versionItem}>
                        <strong>{versionLabel(v, p.renders)}</strong>
                        <span className="muted">
                          <RelativeTime date={new Date(v.created * 1000)} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </Card>
        </div>

        <Card>
          <h2 className={styles.panelTitle}>Details</h2>
          <KeyValueList
            items={[
              {
                label: "Duration",
                value: p.video ? (
                  <span className="mono">{formatDuration(p.video.duration)}</span>
                ) : (
                  "Not ready yet"
                ),
              },
              {
                label: "Original file",
                value: p.original_name
                  ? `${p.original_name}${p.size ? ` (${formatBytes(p.size)})` : ""}`
                  : "Unknown",
              },
              {
                label: "Source language",
                value: p.source_lang ? languageName(p.source_lang) : "Not chosen yet",
              },
              {
                label: "Target languages",
                value: p.target_langs.length ? p.target_langs.map(languageName).join(", ") : "Not chosen yet",
              },
            ]}
          />
        </Card>
      </div>
    </>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  return `${m}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
