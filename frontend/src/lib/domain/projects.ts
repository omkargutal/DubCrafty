import type { JobStatus } from "./jobs";

/** The fields of a project summary that the entry screens use (structurally compatible with the API type). */
export type ProjectLike = {
  id: string;
  name: string;
  status: JobStatus;
  lines: number;
  renders: number;
  video: { duration: number } | null;
  target_langs: readonly string[];
  updated: number;
};

export type NextStep =
  { kind: "link"; label: string; href: string } | { kind: "retry-import"; label: string };

/** The studio steps. M3 links to them; the screens arrive in later milestones. */
export const projectHref = (id: string, step?: "setup" | "script" | "result") =>
  `/projects/${id}${step ? `/${step}` : ""}`;

/**
 * The one obvious next action for a project, by overall status (Stage 06):
 * Draft continues setup; Review Required opens the newest content; Completed opens the result;
 * a project whose import failed offers to retry it.
 */
export function nextStepFor(p: Pick<ProjectLike, "id" | "status" | "renders" | "video">): NextStep {
  switch (p.status) {
    case "draft":
      return { kind: "link", label: "Continue setup", href: projectHref(p.id, "setup") };
    case "queued":
    case "processing":
      return { kind: "link", label: "View progress", href: projectHref(p.id) };
    case "review_required":
      return p.renders > 0
        ? { kind: "link", label: "View result", href: projectHref(p.id, "result") }
        : { kind: "link", label: "Review script", href: projectHref(p.id, "script") };
    case "completed":
      return { kind: "link", label: "View result", href: projectHref(p.id, "result") };
    case "failed":
      return p.video === null
        ? { kind: "retry-import", label: "Retry import" }
        : { kind: "link", label: "Open", href: projectHref(p.id) };
    case "cancelled":
      return { kind: "link", label: "Open", href: projectHref(p.id) };
  }
}

export type StatusFilter = "all" | JobStatus;
export type ProjectSort = "recent" | "name";
export const PROJECT_SORTS: readonly ProjectSort[] = ["recent", "name"];

/** Case-insensitive name search plus an overall-status filter, newest edit first unless sorted by name. */
export function filterProjects<T extends Pick<ProjectLike, "name" | "status" | "updated">>(
  projects: readonly T[],
  {
    query = "",
    status = "all",
    sort = "recent",
  }: { query?: string; status?: StatusFilter; sort?: ProjectSort } = {},
): T[] {
  const q = query.trim().toLowerCase();
  return projects
    .filter(
      (p) => (status === "all" || p.status === status) && (q === "" || p.name.toLowerCase().includes(q)),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        : b.updated - a.updated,
    );
}

/** Counts per status for the filter chips; zero-count statuses are included so chips stay stable. */
export function statusCounts(projects: readonly Pick<ProjectLike, "status">[]): Record<StatusFilter, number> {
  const counts: Record<string, number> = { all: projects.length };
  for (const p of projects) counts[p.status] = (counts[p.status] ?? 0) + 1;
  return counts as Record<StatusFilter, number>;
}
