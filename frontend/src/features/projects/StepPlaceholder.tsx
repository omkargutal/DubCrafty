"use client";

import { notFound, useParams } from "next/navigation";
import { ButtonLink, EmptyState } from "@/components/ui";
import { projectHref } from "@/lib/domain";

const STEPS: Record<string, { title: string; milestone: string }> = {
  setup: { title: "Setup", milestone: "the next milestone" },
  script: { title: "Script", milestone: "a later milestone" },
  result: { title: "Result", milestone: "a later milestone" },
};

/** Links from project cards land here until each studio step is built, instead of on a dead 404. */
export function StepPlaceholder() {
  const { id, step } = useParams<{ id: string; step: string }>();
  const info = STEPS[step];
  if (!info) notFound();
  return (
    <EmptyState
      title={`${info.title} isn't built yet`}
      actions={<ButtonLink href={projectHref(id)}>Back to the project</ButtonLink>}
    >
      This step arrives in {info.milestone}. Your project and its files are safe.
    </EmptyState>
  );
}
