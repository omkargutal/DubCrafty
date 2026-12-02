import { Suspense } from "react";
import { StepRoute } from "@/features/projects/StepRoute";

export default function StepPage() {
  return (
    <Suspense>
      <StepRoute />
    </Suspense>
  );
}
