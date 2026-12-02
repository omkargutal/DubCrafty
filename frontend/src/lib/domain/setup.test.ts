import { describe, expect, it } from "vitest";
import {
  modelBlock,
  pendingDownloads,
  setupBlockers,
  stepItems,
  unsupportedLanguages,
  type ModelLike,
} from "./setup";

const m = (id: string, stage: string, extra: Partial<ModelLike> = {}): ModelLike => ({
  id,
  stage,
  label: id,
  available: true,
  installed: true,
  ...extra,
});
const catalog = [
  m("asr1", "asr"),
  m("tr1", "translate"),
  m("voice", "tts", { languages: ["hi", "en"] }),
  m("mute", "separate"),
  m("sync", "lipsync"),
  m("big", "asr", { installed: false, size_gb: 1.5 }),
  m("gone", "tts", { available: false, reason: "Needs an Apple Silicon Mac." }),
];
const project = {
  target_langs: ["hi"],
  source_lang: "en",
  consent: true,
  options: { clone: true },
  models: { asr: "asr1", translate: "tr1", tts: "voice", separate: "mute", lipsync: "sync" },
};

describe("language support", () => {
  it("treats a null language list as every language", () => {
    expect(unsupportedLanguages({ languages: null }, ["xx"])).toEqual([]);
    expect(unsupportedLanguages({ languages: ["hi"] }, ["hi", "mr"])).toEqual(["mr"]);
  });

  it("explains why a model can't be chosen", () => {
    expect(modelBlock(catalog[6], project)).toBe("Needs an Apple Silicon Mac.");
    expect(modelBlock(catalog[2], { ...project, target_langs: ["hi", "mr"] })).toBe("Can't handle Marathi.");
    expect(modelBlock(catalog[2], project)).toBeNull();
  });
});

describe("pending downloads", () => {
  it("counts only models that are not installed", () => {
    expect(pendingDownloads(project.models, catalog)).toEqual({ models: [], gigabytes: 0 });
    const d = pendingDownloads({ ...project.models, asr: "big" }, catalog);
    expect(d.models.map((x) => x.id)).toEqual(["big"]);
    expect(d.gigabytes).toBe(1.5);
  });
});

describe("setupBlockers", () => {
  it("is empty for a project that is ready", () => {
    expect(setupBlockers(project, catalog)).toEqual([]);
  });

  it("lists what is missing, most important first, in plain words", () => {
    const blockers = setupBlockers({ ...project, target_langs: [], consent: false }, catalog);
    expect(blockers).toEqual(["Add at least one target language", "Confirm voice permission to continue"]);
  });

  it("does not ask for voice permission when cloning is off", () => {
    expect(setupBlockers({ ...project, consent: false, options: { clone: false } }, catalog)).toEqual([]);
  });

  it("names a model that can't speak a chosen language", () => {
    expect(setupBlockers({ ...project, target_langs: ["hi", "mr"] }, catalog)).toEqual([
      "Voice: Can't handle Marathi.",
    ]);
  });
});

describe("stepItems", () => {
  it("locks Script and Result until they exist, and marks Setup done once a script exists", () => {
    const fresh = stepItems({ id: "a", segments: [], renders: [] }, "setup");
    expect(fresh.map((s) => s.state)).toEqual(["current", "locked", "locked"]);
    const scripted = stepItems({ id: "a", segments: [{}], renders: [] }, "script");
    expect(scripted.map((s) => s.state)).toEqual(["done", "current", "locked"]);
    const dubbed = stepItems({ id: "a", segments: [{}], renders: [{}] }, "setup");
    expect(dubbed.map((s) => s.state)).toEqual(["current", "done", "available"]);
  });
});
