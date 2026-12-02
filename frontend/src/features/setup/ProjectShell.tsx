"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ButtonLink, ErrorState, Skeleton, SkeletonRegion, Stepper, TabBar } from "@/components/ui";
import { getProject, isApiError, projectKeys, type Project } from "@/lib/api";
import { stepItems } from "@/lib/domain";
import styles from "./setup.module.css";

/**
 * The frame every project step shares: a way back, the project name, and the Setup / Script / Result steps
 * (a stepper on larger screens, a bottom tab bar on phones). It loads the project and hands it to the step.
 */
export function ProjectShell({
  step,
  children,
}: {
  step: "setup" | "script" | "result";
  children: (project: Project) => React.ReactNode;
}) {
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
        <Skeleton height={240} />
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
            : "Try again."}
      </ErrorState>
    );
  }

  const p = project.data;
  const steps = stepItems(p, step);
  return (
    <>
      <Link href="/projects" className={styles.crumb}>
        <ArrowLeft size={16} aria-hidden="true" /> My projects
      </Link>
      <h1 className={styles.projectName}>{p.name}</h1>
      <Stepper steps={steps} />
      {children(p)}
      <TabBar steps={steps} />
    </>
  );
}
