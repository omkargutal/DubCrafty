import type { StepItem } from "@/components/ui/Steps";
import { languageName } from "./languages";
import { projectHref } from "./projects";

/** The five stages of the dubbing recipe, in the order Setup shows them (Stage 07). */
export const RECIPE_STAGES = [
  { stage: "asr", title: "Listen", purpose: "Hears the original speech and writes it down." },
  {
    stage: "translate",
    title: "Translate",
    purpose: "Turns the original text into each language you chose.",
  },
  { stage: "tts", title: "Voice", purpose: "Speaks the translated lines." },
  { stage: "separate", title: "Original audio", purpose: "Decides what happens to the original sound." },
  { stage: "lipsync", title: "Lip sync", purpose: "Matches the speaker's mouth to the new speech." },
] as const;

export type RecipeStage = (typeof RECIPE_STAGES)[number]["stage"];

export type ModelLike = {
  id: string;
  stage: string;
  label: string;
  size_gb?: number;
  languages?: string[] | null;
  available: boolean;
  reason?: string | null;
  installed: boolean;
};

/** Languages a model cannot handle out of all `langs`. `languages: null` means it handles every language. */
export function unsupportedLanguages(
  model: Pick<ModelLike, "languages"> | undefined,
  langs: readonly string[],
) {
  if (!model?.languages) return [];
  const ok = new Set(model.languages);
  return langs.filter((l) => !ok.has(l));
}

/** Which languages the model of a stage must cover: targets for translate and voice, the source for listening. */
export function languagesNeeded(stage: string, p: { source_lang?: string; target_langs: readonly string[] }) {
  if (stage === "asr") return p.source_lang ? [p.source_lang] : [];
  if (stage === "translate" || stage === "tts") return p.target_langs;
  return [];
}

/** Why a model can't be chosen right now, or null if it can. */
export function modelBlock(
  model: ModelLike,
  p: { source_lang?: string; target_langs: readonly string[] },
): string | null {
  if (!model.available) return model.reason || "Not available on this computer.";
  const missing = unsupportedLanguages(model, languagesNeeded(model.stage, p));
  if (missing.length) return `Can't handle ${missing.map(languageName).join(", ")}.`;
  return null;
}

/** Models the project will need that are not on this computer yet (`none` and built-in choices have size 0). */
export function pendingDownloads(models: Readonly<Record<string, string>>, catalog: readonly ModelLike[]) {
  const needed = Object.values(models)
    .map((id) => catalog.find((m) => m.id === id))
    .filter((m): m is ModelLike => Boolean(m) && !m!.installed);
  return { models: needed, gigabytes: needed.reduce((sum, m) => sum + (m.size_gb ?? 0), 0) };
}

export type SetupFacts = {
  target_langs: readonly string[];
  source_lang?: string;
  consent: boolean;
  options: { clone?: boolean };
  models: Readonly<Record<string, string>>;
};

/** What stops Continue, most important first. An empty list means the project can go on. */
export function setupBlockers(p: SetupFacts, catalog: readonly ModelLike[]): string[] {
  const out: string[] = [];
  if (p.target_langs.length === 0) out.push("Add at least one target language");
  if (p.options.clone !== false && !p.consent) out.push("Confirm voice permission to continue");
  for (const { stage } of RECIPE_STAGES) {
    const model = catalog.find((m) => m.id === p.models[stage]);
    if (!model) {
      if (stage === "translate") out.push("Choose a translation model");
      continue;
    }
    const block = modelBlock(model, p);
    if (block) out.push(`${RECIPE_STAGES.find((s) => s.stage === stage)!.title}: ${block}`);
  }
  return out;
}

/** Stepper states for a project: Script and Result unlock as the project earns them (Stage 03). */
export function stepItems(
  p: { id: string; segments: readonly unknown[]; renders: readonly unknown[] },
  current: "setup" | "script" | "result",
): StepItem[] {
  const hasScript = p.segments.length > 0;
  const hasVersion = p.renders.length > 0;
  const state = (id: "setup" | "script" | "result", reachable: boolean, done: boolean): StepItem["state"] =>
    id === current ? "current" : !reachable ? "locked" : done ? "done" : "available";
  return [
    {
      id: "setup",
      label: "Setup",
      href: projectHref(p.id, "setup"),
      state: state("setup", true, hasScript),
    },
    {
      id: "script",
      label: "Script",
      href: projectHref(p.id, "script"),
      state: state("script", hasScript, hasVersion),
      lockedReason: "Create a script first",
    },
    {
      id: "result",
      label: "Result",
      href: projectHref(p.id, "result"),
      state: state("result", hasVersion, false),
      lockedReason: "Dub a version first",
    },
  ];
}
