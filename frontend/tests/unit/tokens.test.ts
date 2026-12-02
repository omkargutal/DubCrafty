import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const local = readFileSync("src/styles/tokens.css", "utf8");
const designCopy = "../docs/stage-04-design-system/tokens.css";

describe("design tokens", () => {
  it("define both themes and the speaker text token", () => {
    expect(local).toContain(':root[data-theme="dark"]');
    expect(local).toContain("--on-speaker");
    expect(local).toContain("--border-control");
  });

  // The design docs keep a reference copy; they must not drift from the code.
  it.skipIf(!existsSync(designCopy))("match the copy in the design documentation", () => {
    expect(local).toBe(readFileSync(designCopy, "utf8"));
  });
});
