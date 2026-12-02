import { Suspense } from "react";
import { StepPlaceholder } from "@/features/projects/StepPlaceholder";

export default function StepPage() {
  return (
    <Suspense>
      <StepPlaceholder />
    </Suspense>
  );
}
