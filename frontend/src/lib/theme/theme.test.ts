import { describe, expect, it } from "vitest";
import { isThemePreference, resolveTheme, themeInitScript } from "./theme";

describe("resolveTheme", () => {
  it("honours an explicit choice", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the system when set to system", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("falls back to dark, the product default, when the system is unknown", () => {
    expect(resolveTheme("system", null)).toBe("dark");
  });
});

describe("isThemePreference", () => {
  it("accepts only the three preferences", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("sepia")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });
});

describe("themeInitScript", () => {
  const run = (stored: string | null, dark: boolean, light: boolean) => {
    window.localStorage.clear();
    if (stored) window.localStorage.setItem("dubcrafty-theme", stored);
    window.matchMedia = ((q: string) => ({
      matches: q.includes("dark") ? dark : light,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia;
    new Function(themeInitScript)();
    return document.documentElement.getAttribute("data-theme");
  };

  it("applies a stored light or dark choice before paint", () => {
    expect(run("light", true, false)).toBe("light");
    expect(run("dark", false, true)).toBe("dark");
  });

  it("follows the OS when nothing is stored", () => {
    expect(run(null, true, false)).toBe("dark");
    expect(run(null, false, true)).toBe("light");
  });

  it("defaults to dark when the OS expresses no preference", () => {
    expect(run(null, false, false)).toBe("dark");
  });

  it("ignores junk in storage", () => {
    expect(run("sepia", false, true)).toBe("light");
  });
});
