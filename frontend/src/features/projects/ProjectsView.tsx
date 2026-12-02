"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  SegmentedControl,
  Select,
  Skeleton,
  SkeletonRegion,
  TextField,
  useToast,
  type SegmentOption,
} from "@/components/ui";
import {
  deleteProject,
  isApiError,
  listProjects,
  projectKeys,
  renameProject,
  retryImport,
  type ProjectSummary,
} from "@/lib/api";
import {
  JOB_STATUS_META,
  JOB_STATUSES,
  PROJECT_SORTS,
  filterProjects,
  statusCounts,
  type ProjectSort,
  type StatusFilter,
} from "@/lib/domain";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { ProjectCard } from "./ProjectCard";
import { RenameDialog } from "./RenameDialog";
import styles from "./projects.module.css";

const POLL_MS = 1000;

/** The plain reason a change was refused (the engine refuses edits and deletes while a job runs for the project). */
function failureMessage(error: unknown, action: string): string {
  if (isApiError(error) && error.kind === "conflict") {
    return `Couldn't ${action}: a job is still running for this project. Wait for it to finish, then try again.`;
  }
  return isApiError(error) ? error.message : `Couldn't ${action}. Try again.`;
}

export function ProjectsView() {
  const client = useQueryClient();
  const toast = useToast();
  // Search, status and sort live in the address (?q=&status=&sort=) so a filtered view survives a refresh
  // and can be bookmarked. Unknown values in a hand-edited link fall back to the defaults.
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState<StatusFilter>(() => {
    const s = params.get("status");
    return s && (JOB_STATUSES as readonly string[]).includes(s) ? (s as StatusFilter) : "all";
  });
  const [sort, setSort] = useState<ProjectSort>(() => {
    const s = params.get("sort");
    return (PROJECT_SORTS as readonly string[]).includes(s ?? "") ? (s as ProjectSort) : "recent";
  });
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set("q", query);
    if (status !== "all") next.set("status", status);
    if (sort !== "recent") next.set("sort", sort);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [query, status, sort]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createKey, setCreateKey] = useState(0); // a new key each time the dialog opens, so it starts clean
  const [renaming, setRenaming] = useState<ProjectSummary | null>(null);
  const [deleting, setDeleting] = useState<ProjectSummary | null>(null);

  const projects = useQuery({
    queryKey: projectKeys.list(),
    queryFn: listProjects,
    // Poll while any project has a job running, so progress and status update without a reload.
    refetchInterval: (q) => (q.state.data?.some((p) => p.active_job) ? POLL_MS : false),
  });

  const refresh = () => client.invalidateQueries({ queryKey: projectKeys.all });

  const rename = useMutation({
    mutationFn: ({ project, name }: { project: ProjectSummary; name: string }) =>
      renameProject(project.id, name),
    onSuccess: async (_, { name }) => {
      await refresh();
      setRenaming(null);
      toast.show({ message: `Renamed to “${name}”.` });
    },
    onError: (error) => toast.show({ message: failureMessage(error, "rename it"), tone: "error" }),
  });

  const remove = useMutation({
    mutationFn: (project: ProjectSummary) => deleteProject(project.id),
    onSuccess: async (_, project) => {
      await refresh();
      setDeleting(null);
      toast.show({ message: `Deleted “${project.name}”.` });
    },
    onError: (error) => {
      setDeleting(null);
      toast.show({ message: failureMessage(error, "delete it"), tone: "error" });
    },
  });

  const retry = useMutation({
    mutationFn: (project: ProjectSummary) => retryImport(project.id),
    onSuccess: async () => {
      await refresh();
      toast.show({ message: "Trying the import again." });
    },
    onError: (error) => toast.show({ message: failureMessage(error, "retry the import"), tone: "error" }),
  });

  const all = projects.data ?? [];
  const counts = statusCounts(all);
  const visible = filterProjects(all, { query, status, sort });
  const filtered = query.trim() !== "" || status !== "all";

  const statusOptions: SegmentOption<StatusFilter>[] = [
    { value: "all", label: "All", count: counts.all },
    ...JOB_STATUSES.filter((s) => (counts[s] ?? 0) > 0 || s === status).map((s) => ({
      value: s as StatusFilter,
      label: JOB_STATUS_META[s].label,
      count: counts[s] ?? 0,
    })),
  ];

  const openCreate = () => {
    setCreateKey((k) => k + 1);
    setCreateOpen(true);
  };

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>My projects</h1>
          {projects.isSuccess && (
            <p className={styles.count} aria-live="polite">
              {filtered ? `${visible.length} of ${all.length}` : all.length}{" "}
              {all.length === 1 ? "project" : "projects"}
            </p>
          )}
        </div>
        <Button variant="primary" leadingIcon={<Plus size={16} />} onClick={openCreate}>
          New project
        </Button>
      </div>

      {projects.isPending && (
        <SkeletonRegion label="Loading projects">
          <ul className={styles.grid}>
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <Skeleton height={150} />
                <Skeleton width="60%" height={18} />
              </li>
            ))}
          </ul>
        </SkeletonRegion>
      )}

      {projects.isError && (
        <ErrorState
          title={
            isApiError(projects.error) && projects.error.kind === "engine_unreachable"
              ? "Can't reach the DubCrafty engine"
              : "Couldn't load your projects"
          }
          details={isApiError(projects.error) ? (projects.error.detail ?? undefined) : undefined}
          actions={
            <Button variant="primary" onClick={() => projects.refetch()} loading={projects.isFetching}>
              Try again
            </Button>
          }
        >
          {isApiError(projects.error) ? projects.error.message : "Something went wrong. Try again."}
        </ErrorState>
      )}

      {projects.isSuccess && all.length === 0 && (
        <EmptyState
          title="Dub your first video"
          actions={
            <Button variant="primary" onClick={openCreate}>
              Choose a video
            </Button>
          }
        >
          Add a video to get started. You can choose languages next.
        </EmptyState>
      )}

      {projects.isSuccess && all.length > 0 && (
        <>
          <div className={styles.toolbar} role="search">
            <div className={styles.search}>
              <TextField
                label="Search projects"
                labelHidden
                type="search"
                placeholder="Search projects"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-describedby={undefined}
              />
            </div>
            <SegmentedControl label="Status" options={statusOptions} value={status} onChange={setStatus} />
            <div className={styles.sort}>
              <Select
                label="Sort by"
                options={[
                  { value: "recent", label: "Recently edited" },
                  { value: "name", label: "Name (A–Z)" },
                ]}
                value={sort}
                onChange={(v) => setSort(v as ProjectSort)}
              />
            </div>
            {filtered && (
              <Button
                variant="ghost"
                leadingIcon={<Search size={16} />}
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title="No projects match"
              actions={
                <Button
                  variant="primary"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            >
              {query.trim() ? `Nothing named “${query.trim()}”` : "Nothing"}
              {status !== "all" ? ` is ${JOB_STATUS_META[status].label} right now.` : " matches that search."}
            </EmptyState>
          ) : (
            <ul className={styles.grid} aria-label="Projects">
              {visible.map((project) => (
                <li key={project.id}>
                  <ProjectCard
                    project={project}
                    actions={{
                      onRename: setRenaming,
                      onDelete: setDeleting,
                      onRetryImport: (p) => retry.mutate(p),
                      retrying: retry.isPending && retry.variables?.id === project.id,
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <CreateProjectDialog key={createKey} open={createOpen} onClose={() => setCreateOpen(false)} />
      <RenameDialog
        key={renaming?.id ?? "none"}
        project={renaming}
        onClose={() => setRenaming(null)}
        onSave={(project, name) => rename.mutate({ project, name })}
        saving={rename.isPending}
      />
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
        title={`Delete “${deleting?.name ?? ""}”?`}
        description={`This removes the video, its script${deleting && deleting.renders > 0 ? ` and ${deleting.renders} ${deleting.renders === 1 ? "version" : "versions"}` : ""} from this computer. This can't be undone.`}
        confirmLabel="Delete project"
      />
    </>
  );
}
