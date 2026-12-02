"use client";

import { useRouter } from "next/navigation";
import { VideoCard, type MenuItem } from "@/components/ui";
import { getApiBaseUrl, type ProjectSummary } from "@/lib/api";
import { nextStepFor, projectHref } from "@/lib/domain";

export type ProjectCardActions = {
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
  onRetryImport: (project: ProjectSummary) => void;
  retrying?: boolean;
};

/** Adapts an engine project summary to the card: next step, menu, thumbnail and live job progress. */
export function ProjectCard({ project, actions }: { project: ProjectSummary; actions: ProjectCardActions }) {
  const router = useRouter();
  const step = nextStepFor(project);
  const failedImport = project.status === "failed" && project.video === null;
  const busy = project.active_job != null;

  const menu: MenuItem[] = [
    { id: "open", label: "Open", onSelect: () => router.push(projectHref(project.id)) },
    { id: "rename", label: "Rename", onSelect: () => actions.onRename(project), disabled: busy },
    ...(failedImport
      ? [{ id: "retry", label: "Retry import", onSelect: () => actions.onRetryImport(project) }]
      : []),
    { type: "separator" as const },
    {
      id: "delete",
      label: "Delete…",
      danger: true,
      onSelect: () => actions.onDelete(project),
      disabled: busy,
    },
  ];

  return (
    <VideoCard
      headingLevel={2}
      project={{
        id: project.id,
        name: project.name,
        durationSeconds: project.video?.duration ?? 0,
        thumbnailUrl: project.video ? `${getApiBaseUrl()}/media/${project.id}/thumb.jpg` : undefined,
        status: project.status,
        lastEdited: new Date(project.updated * 1000).toISOString(),
        languages: project.dubbed_langs ?? [],
        versionCount: project.renders,
      }}
      menuItems={menu}
      nextStep={
        step.kind === "link"
          ? step
          : {
              kind: "action",
              label: step.label,
              onClick: () => actions.onRetryImport(project),
              loading: actions.retrying ?? false,
            }
      }
      progress={
        project.active_job
          ? { value: project.active_job.progress, message: project.active_job.message }
          : undefined
      }
    />
  );
}
