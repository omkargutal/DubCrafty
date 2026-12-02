#!/usr/bin/env node
/** Fails if src/lib/api/schema.d.ts is out of date with ../contracts/openapi.yaml (CI gate). */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "api-types-"));
const out = join(dir, "schema.d.ts");
execFileSync("npx", ["openapi-typescript", "../contracts/openapi.yaml", "-o", out], { stdio: "pipe" });
const fresh = readFileSync(out, "utf8");
const committed = readFileSync("src/lib/api/schema.d.ts", "utf8");
if (fresh !== committed) {
  console.error("src/lib/api/schema.d.ts is out of date. Run `npm run api:types` and commit the result.");
  process.exit(1);
}
console.log("api types: schema.d.ts matches the contract");
