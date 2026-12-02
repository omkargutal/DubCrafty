import { describe, expect, it } from "vitest";
import { findColourLiterals } from "./token-lint.mjs";

describe("token lint", () => {
  it("flags hex and functional colours", () => {
    const hits = findColourLiterals(".a{color:#fff;background:#1A212D}\n.b{color:rgb(0 0 0 / .5)}");
    expect(hits.map((h) => h.text)).toEqual(["#fff", "#1A212D", "rgb("]);
    expect(hits[2].line).toBe(2);
  });

  it("accepts semantic tokens", () => {
    expect(findColourLiterals(".a{color:var(--text);background:var(--brand-tint)}")).toEqual([]);
  });

  it("ignores URL fragments, entities and explicit opt-outs", () => {
    expect(findColourLiterals("// see https://x.test/#abc123")).toEqual([]);
    expect(findColourLiterals("it&#39;s")).toEqual([]);
    expect(findColourLiterals("color: #fff; /* token-lint-ignore: brand asset */")).toEqual([]);
  });
});
