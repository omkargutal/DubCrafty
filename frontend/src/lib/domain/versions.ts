import { languageName } from "./languages";

/**
 * A version is one generated dub for one target language. Versions are immutable: a new
 * dub for the same language creates the next number and never overwrites an earlier one.
 * Numbers count per language (Hindi v1, Hindi v2, Marathi v1).
 */
export type ProjectVersion = {
  id: string;
  language: string;
  number: number;
  createdAt: string;
};

export function versionLabel(v: Pick<ProjectVersion, "language" | "number">): string {
  return `${languageName(v.language)} v${v.number}`;
}

export function nextVersionNumber(
  versions: readonly Pick<ProjectVersion, "language" | "number">[],
  language: string,
): number {
  return versions.filter((v) => v.language === language).reduce((max, v) => Math.max(max, v.number), 0) + 1;
}

/** Languages in the order of their first version; versions newest first within a language. */
export function groupVersionsByLanguage<T extends Pick<ProjectVersion, "language" | "number">>(
  versions: readonly T[],
): { language: string; versions: T[] }[] {
  const order: string[] = [];
  const byLanguage = new Map<string, T[]>();
  for (const v of [...versions].sort((a, b) => a.number - b.number)) {
    if (!byLanguage.has(v.language)) {
      byLanguage.set(v.language, []);
      order.push(v.language);
    }
    byLanguage.get(v.language)!.push(v);
  }
  return order.map((language) => ({ language, versions: byLanguage.get(language)!.reverse() }));
}
