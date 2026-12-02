import { Suspense } from "react";
import type { Metadata } from "next";
import { ProjectsView } from "@/features/projects/ProjectsView";

export const metadata: Metadata = { title: "My projects" };

export default function ProjectsPage() {
  return (
    <Suspense>
      <ProjectsView />
    </Suspense>
  );
}
