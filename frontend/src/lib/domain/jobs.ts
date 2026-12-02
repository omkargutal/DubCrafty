/**
 * Job vocabulary (decided 2 Dec 2026). These names are shown to users as written.
 * A project only shows the stages that apply to its configuration.
 */
export const JOB_STAGES = [
  { id: "uploading", label: "Uploading" },
  { id: "audio_extraction", label: "Audio Extraction" },
  { id: "transcription", label: "Transcription" },
  { id: "translation", label: "Translation" },
  { id: "voice_generation", label: "Voice Generation" },
  { id: "audio_synchronization", label: "Audio Synchronization" },
  { id: "lip_synchronization", label: "Lip Synchronization" },
  { id: "final_rendering", label: "Final Rendering" },
  { id: "completed", label: "Completed" },
] as const;

export type JobStageId = (typeof JOB_STAGES)[number]["id"];

export const JOB_STATUSES = [
  "draft",
  "queued",
  "processing",
  "review_required",
  "completed",
  "failed",
  "cancelled",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

/** Stage 04 status tones: colour + shape icon + word, never colour alone. */
export type StatusTone = "success" | "attention" | "error" | "info" | "neutral" | "working";

export const JOB_STATUS_META: Record<JobStatus, { label: string; tone: StatusTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  queued: { label: "Queued", tone: "info" },
  processing: { label: "Processing", tone: "working" },
  review_required: { label: "Review Required", tone: "attention" },
  completed: { label: "Completed", tone: "success" },
  failed: { label: "Failed", tone: "error" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export function stageLabel(id: JobStageId): string {
  return JOB_STAGES.find((s) => s.id === id)!.label;
}

/** What a project's configuration changes about the pipeline. */
export type PipelineConfig = {
  /** True while the video is still being uploaded; false once it is in the project. */
  includeUpload: boolean;
  /** Lip sync can be switched off ("No lip sync"); its stage is then not shown at all. */
  lipSync: boolean;
};

/** The stages to show for a configuration, in order. "Completed" always closes the list. */
export function applicableStages(config: PipelineConfig): JobStageId[] {
  return JOB_STAGES.map((s) => s.id).filter((id) => {
    if (id === "uploading") return config.includeUpload;
    if (id === "lip_synchronization") return config.lipSync;
    return true;
  });
}

export type StageState = "done" | "current" | "pending" | "review" | "failed";

/**
 * State of each applicable stage given where the job is. Stages skipped by configuration are
 * never returned, so a disabled stage can never appear as a pending task.
 */
export function stageStates(
  stages: readonly JobStageId[],
  current: JobStageId | null,
  status: JobStatus,
): { id: JobStageId; state: StageState }[] {
  if (status === "completed") return stages.map((id) => ({ id, state: "done" }));
  const at = current === null ? -1 : stages.indexOf(current);
  return stages.map((id, index) => {
    if (status === "draft" || status === "queued") return { id, state: "pending" };
    if (at === -1 || index > at) return { id, state: "pending" };
    if (index < at) return { id, state: "done" };
    if (status === "failed") return { id, state: "failed" };
    if (status === "review_required") return { id, state: "review" };
    if (status === "cancelled") return { id, state: "pending" };
    return { id, state: "current" };
  });
}

/** The engine reports job states (queued, running, done, error, cancelled); the interface shows the overall statuses. */
export function jobStatusFromState(state: "queued" | "running" | "done" | "error" | "cancelled"): JobStatus {
  switch (state) {
    case "queued":
      return "queued";
    case "running":
      return "processing";
    case "done":
      return "completed";
    case "error":
      return "failed";
    case "cancelled":
      return "cancelled";
  }
}
