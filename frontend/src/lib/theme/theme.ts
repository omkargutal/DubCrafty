export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "dubcrafty-theme";
export const THEME_PREFERENCES: readonly ThemePreference[] = ["system", "light", "dark"];

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (THEME_PREFERENCES as readonly string[]).includes(value);
}

/** Dark is the product default (Stage 04): "system" follows the OS, falling back to dark. */
export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean | null): ResolvedTheme {
  if (preference === "light") return "light";
  if (preference === "dark") return "dark";
  if (systemPrefersDark === null) return "dark";
  return systemPrefersDark ? "dark" : "light";
}

/**
 * Runs synchronously in <head> before first paint so the page never flashes the wrong theme.
 * Must stay dependency-free: it is serialised into the HTML as a string.
 */
export const themeInitScript = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var p=localStorage.getItem(k);if(p!=="light"&&p!=="dark"&&p!=="system")p="system";var d=p==="dark"||(p==="system"&&(!window.matchMedia||window.matchMedia("(prefers-color-scheme: dark)").matches||!window.matchMedia("(prefers-color-scheme: light)").matches));document.documentElement.setAttribute("data-theme",d?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;
