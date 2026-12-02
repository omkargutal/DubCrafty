import { languageName } from "./languages";

/**
 * A version is one generated dub for one target language (the engine calls it a render). Versions are immutable:
 * a new dub for the same language gets the next number and never overwrites an earlier one.
 * Numbers count per language (Hindi v1, Hindi v2, Marathi v1).
 *
 * The contract makes `number` a NEW engine field. Until the engine sends it, the number is derived from creation
 * order within the language, so the display is the same either way.
 */
export type VersionLike = { lang: string; number?: number; created: number };

export function numberOf<T extends VersionLike>(version: T, all: readonly T[]): number {
  if (version.number !== undefined) return version.number;
  const earlier = all.filter((v) => v.lang === version.lang && v.created < version.created).length;
  return earlier + 1;
}

export function versionLabel<T extends VersionLike>(version: T, all: readonly T[] = [version]): string {
  return `${languageName(version.lang)} v${numberOf(version, all)}`;
}

export function nextVersionNumber(versions: readonly VersionLike[], lang: string): number {
  const inLanguage = versions.filter((v) => v.lang === lang);
  return inLanguage.reduce((max, v) => Math.max(max, numberOf(v, versions)), 0) + 1;
}

/** Languages in the order of their first version; versions newest first within a language. */
export function groupVersionsByLanguage<T extends VersionLike>(
  versions: readonly T[],
): { lang: string; versions: (T & { number: number })[] }[] {
  const order: string[] = [];
  const byLanguage = new Map<string, (T & { number: number })[]>();
  for (const v of [...versions].sort((a, b) => a.created - b.created)) {
    if (!byLanguage.has(v.lang)) {
      byLanguage.set(v.lang, []);
      order.push(v.lang);
    }
    byLanguage.get(v.lang)!.push({ ...v, number: numberOf(v, versions) });
  }
  return order.map((lang) => ({ lang, versions: byLanguage.get(lang)!.sort((a, b) => b.number - a.number) }));
}
