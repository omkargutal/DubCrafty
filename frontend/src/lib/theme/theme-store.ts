import { THEME_STORAGE_KEY, isThemePreference, resolveTheme, type ThemePreference } from "./theme";

const listeners = new Set<() => void>();
const CHANGE_EVENT = "dubcrafty-theme-change";

export function readPreference(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

/** Mirrors the inline init script: dark when the OS says dark or expresses no preference. */
function systemPrefersDark(): boolean | null {
  if (!window.matchMedia) return null;
  return (
    window.matchMedia("(prefers-color-scheme: dark)").matches ||
    !window.matchMedia("(prefers-color-scheme: light)").matches
  );
}

export function applyTheme(preference: ThemePreference): void {
  document.documentElement.setAttribute("data-theme", resolveTheme(preference, systemPrefersDark()));
}

export function writePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    /* storage can be unavailable (private mode); the choice then lasts for this page only */
  }
  applyTheme(preference);
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY || e.key === null) {
      applyTheme(readPreference());
      listener();
    }
  };
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const onSystem = () => {
    if (readPreference() === "system") applyTheme("system");
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  media?.addEventListener("change", onSystem);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
    media?.removeEventListener("change", onSystem);
  };
}

export const getServerPreference = (): ThemePreference => "system";
