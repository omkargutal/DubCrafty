/** Timing options (decided 2 Dec 2026). Preserve Original Timing is the default. */
export const TIMING_MODES = ["preserve_original", "natural_speech", "fit_original_duration"] as const;

export type TimingMode = (typeof TIMING_MODES)[number];

export const TIMING_OPTIONS: Record<TimingMode, { label: string; description: string }> = {
  preserve_original: {
    label: "Preserve Original Timing",
    description: "Keep the dubbed speech aligned with the original speech timing.",
  },
  natural_speech: {
    label: "Natural Speech",
    description: "Prioritize natural voice delivery, allowing slight timing differences.",
  },
  fit_original_duration: {
    label: "Fit Original Duration",
    description: "Adjust generated speech to fit the original speech duration as closely as possible.",
  },
};

export const DEFAULT_TIMING_MODE: TimingMode = "preserve_original";
