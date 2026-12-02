"use client";

import { useParams } from "next/navigation";
import { SetupView } from "@/features/setup/SetupView";
import { StepPlaceholder } from "./StepPlaceholder";

/** Setup is built; Script and Result still show the placeholder. */
export function StepRoute() {
  const { step } = useParams<{ step: string }>();
  return step === "setup" ? <SetupView /> : <StepPlaceholder />;
}
