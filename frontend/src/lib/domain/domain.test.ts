import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMING_MODE,
  JOB_STAGES,
  JOB_STATUS_META,
  JOB_STATUSES,
  TIMING_MODES,
  TIMING_OPTIONS,
  applicableStages,
  formatRelativeTime,
  groupVersionsByLanguage,
  languageName,
  nextVersionNumber,
  stageLabel,
  jobStatusFromState,
  stageStates,
  versionLabel,
  LANGUAGES,
} from "./index";

describe("job stages and statuses", () => {
  it("use the agreed names in the agreed order", () => {
    expect(JOB_STAGES.map((s) => s.label)).toEqual([
      "Uploading",
      "Audio Extraction",
      "Transcription",
      "Translation",
      "Voice Generation",
      "Audio Synchronization",
      "Lip Synchronization",
      "Final Rendering",
      "Completed",
    ]);
    expect(JOB_STATUSES.map((s) => JOB_STATUS_META[s].label)).toEqual([
      "Draft",
      "Queued",
      "Processing",
      "Review Required",
      "Completed",
      "Failed",
      "Cancelled",
    ]);
  });

  it("never shows Lip Synchronization when lip sync is disabled", () => {
    const off = applicableStages({ includeUpload: false, lipSync: false });
    expect(off).not.toContain("lip_synchronization");
    expect(off).toContain("final_rendering");
    expect(off.at(-1)).toBe("completed");
    const states = stageStates(off, "voice_generation", "processing");
    expect(states.map((s) => s.id)).not.toContain("lip_synchronization");
  });

  it("shows Uploading only while the video is being uploaded", () => {
    expect(applicableStages({ includeUpload: true, lipSync: true })[0]).toBe("uploading");
    expect(applicableStages({ includeUpload: false, lipSync: true })[0]).toBe("audio_extraction");
  });

  it("derives per-stage state from where the job is", () => {
    const stages = applicableStages({ includeUpload: false, lipSync: true });
    const at = (status: Parameters<typeof stageStates>[2]) =>
      Object.fromEntries(stageStates(stages, "voice_generation", status).map((s) => [s.id, s.state]));

    expect(at("processing")).toMatchObject({
      transcription: "done",
      voice_generation: "current",
      final_rendering: "pending",
    });
    expect(at("failed").voice_generation).toBe("failed");
    expect(at("review_required").voice_generation).toBe("review");
    expect(at("cancelled").voice_generation).toBe("pending");
    expect(Object.values(at("completed")).every((s) => s === "done")).toBe(true);
    expect(
      Object.values(stageStates(stages, null, "queued").map((s) => s.state)).every((s) => s === "pending"),
    ).toBe(true);
  });

  it("maps statuses to Stage 04 tones", () => {
    expect(JOB_STATUS_META.review_required.tone).toBe("attention");
    expect(JOB_STATUS_META.failed.tone).toBe("error");
    expect(JOB_STATUS_META.processing.tone).toBe("working");
    expect(stageLabel("audio_extraction")).toBe("Audio Extraction");
  });
});

describe("jobStatusFromState", () => {
  it("maps every engine job state onto the overall statuses", () => {
    expect(jobStatusFromState("queued")).toBe("queued");
    expect(jobStatusFromState("running")).toBe("processing");
    expect(jobStatusFromState("done")).toBe("completed");
    expect(jobStatusFromState("error")).toBe("failed");
    expect(jobStatusFromState("cancelled")).toBe("cancelled");
  });
});

describe("timing options", () => {
  it("offers exactly three options and defaults to Preserve Original Timing", () => {
    expect(TIMING_MODES).toHaveLength(3);
    expect(DEFAULT_TIMING_MODE).toBe("preserve_original");
    expect(TIMING_OPTIONS.preserve_original.label).toBe("Preserve Original Timing");
    expect(TIMING_OPTIONS.natural_speech.label).toBe("Natural Speech");
    expect(TIMING_OPTIONS.fit_original_duration.label).toBe("Fit Original Duration");
  });
});

describe("versions", () => {
  const versions = [
    { id: "a", lang: "hi", number: 1, created: 1 },
    { id: "b", lang: "mr", number: 1, created: 2 },
    { id: "c", lang: "hi", number: 2, created: 3 },
    { id: "d", lang: "fr", number: 1, created: 4 },
  ];

  it("numbers versions per language and never reuses a number", () => {
    expect(nextVersionNumber(versions, "hi")).toBe(3);
    expect(nextVersionNumber(versions, "mr")).toBe(2);
    expect(nextVersionNumber(versions, "de")).toBe(1);
    expect(versionLabel(versions[2], versions)).toBe("Hindi v2");
  });

  it("groups by language, newest version first, keeping earlier versions", () => {
    const groups = groupVersionsByLanguage(versions);
    expect(groups.map((g) => g.lang)).toEqual(["hi", "mr", "fr"]);
    expect(groups[0].versions.map((v) => v.number)).toEqual([2, 1]);
  });

  it("derives numbers from creation order when the engine does not send them yet", () => {
    const unnumbered = [
      { id: "x", lang: "hi", created: 30 },
      { id: "y", lang: "hi", created: 10 },
      { id: "z", lang: "mr", created: 20 },
    ];
    expect(versionLabel(unnumbered[0], unnumbered)).toBe("Hindi v2");
    expect(versionLabel(unnumbered[1], unnumbered)).toBe("Hindi v1");
    expect(versionLabel(unnumbered[2], unnumbered)).toBe("Marathi v1");
    expect(nextVersionNumber(unnumbered, "hi")).toBe(3);
    expect(groupVersionsByLanguage(unnumbered)[0].versions.map((v) => v.id)).toEqual(["x", "y"]);
  });

  it("prefers the engine's number over a derived one", () => {
    expect(versionLabel({ lang: "hi", number: 7, created: 1 }, [{ lang: "hi", number: 7, created: 1 }])).toBe(
      "Hindi v7",
    );
  });

  it("knows the 39 languages", () => {
    expect(LANGUAGES).toHaveLength(39);
    expect(languageName("mr")).toBe("Marathi");
    expect(languageName("xx")).toBe("xx");
  });
});

describe("formatRelativeTime", () => {
  const now = new Date(2026, 11, 2, 14, 0, 0); // 2 Dec 2026, 14:00 local
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const min = 60_000;
  const hour = 60 * min;

  it("matches the agreed wording", () => {
    expect(formatRelativeTime(ago(10_000), now)).toBe("Just now");
    expect(formatRelativeTime(ago(5 * min), now)).toBe("5 minutes ago");
    expect(formatRelativeTime(ago(1 * min), now)).toBe("1 minute ago");
    expect(formatRelativeTime(ago(2 * hour), now)).toBe("2 hours ago");
    expect(formatRelativeTime(new Date(2026, 11, 1, 9, 0), now)).toBe("Yesterday");
    expect(formatRelativeTime(new Date(2026, 10, 29, 9, 0), now)).toBe("3 days ago");
  });

  it("uses calendar days: late yesterday is still Yesterday just after midnight", () => {
    const justAfterMidnight = new Date(2026, 11, 2, 0, 10);
    expect(formatRelativeTime(new Date(2026, 11, 1, 23, 50), justAfterMidnight)).toBe("20 minutes ago");
    expect(formatRelativeTime(new Date(2026, 11, 1, 20, 0), justAfterMidnight)).toBe("Yesterday");
  });

  it("falls back to weeks, then a date, for older edits and tolerates clock skew", () => {
    expect(formatRelativeTime(new Date(2026, 10, 18, 9, 0), now)).toBe("2 weeks ago");
    expect(formatRelativeTime(new Date(2026, 8, 1), now)).toMatch(/2026/);
    expect(formatRelativeTime(new Date(now.getTime() + 5_000), now)).toBe("Just now");
  });
});
