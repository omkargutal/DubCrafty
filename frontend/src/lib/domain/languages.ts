/** The 39 languages the engine offers (ISO 639-1). Which models support which is a separate question. */
export const LANGUAGES = [
  ["en", "English"],
  ["hi", "Hindi"],
  ["mr", "Marathi"],
  ["bn", "Bengali"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["gu", "Gujarati"],
  ["kn", "Kannada"],
  ["ml", "Malayalam"],
  ["pa", "Punjabi"],
  ["ur", "Urdu"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["it", "Italian"],
  ["pt", "Portuguese"],
  ["nl", "Dutch"],
  ["ru", "Russian"],
  ["uk", "Ukrainian"],
  ["pl", "Polish"],
  ["tr", "Turkish"],
  ["ar", "Arabic"],
  ["he", "Hebrew"],
  ["fa", "Persian"],
  ["zh", "Chinese"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["vi", "Vietnamese"],
  ["th", "Thai"],
  ["id", "Indonesian"],
  ["ms", "Malay"],
  ["tl", "Filipino"],
  ["sv", "Swedish"],
  ["da", "Danish"],
  ["no", "Norwegian"],
  ["fi", "Finnish"],
  ["el", "Greek"],
  ["sw", "Swahili"],
  ["cs", "Czech"],
] as const;

export type LanguageCode = (typeof LANGUAGES)[number][0];

const NAMES: Record<string, string> = Object.fromEntries(LANGUAGES);

export function languageName(code: string): string {
  return NAMES[code] ?? code;
}
