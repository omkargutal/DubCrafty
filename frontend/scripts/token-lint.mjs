#!/usr/bin/env node
/**
 * Token lint (Stage 10 gate): product code must not contain colour literals.
 * Colours come from semantic tokens in src/styles/tokens.css only.
 * A line may opt out with a trailing `token-lint-ignore` comment (use sparingly, explain why).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const COLOUR =
  /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/g;
const EXTENSIONS = new Set([".css", ".ts", ".tsx", ".js", ".jsx", ".mjs"]);
const ALLOWED_FILES = new Set(["src/styles/tokens.css"]);
const IGNORED_DIRS = new Set(["node_modules", ".next", "coverage", "test-results", "playwright-report"]);

export function findColourLiterals(source) {
  const hits = [];
  source.split("\n").forEach((line, index) => {
    if (line.includes("token-lint-ignore")) return;
    // Ignore URL fragments and HTML entities such as &#39;
    const cleaned = line.replace(/&#\d+;/g, "").replace(/https?:\/\/\S+/g, "");
    for (const match of cleaned.matchAll(COLOUR)) {
      hits.push({ line: index + 1, text: match[0] });
    }
  });
  return hits;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (IGNORED_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

export function lintTree(root) {
  const problems = [];
  const srcDir = join(root, "src");
  for (const file of walk(srcDir)) {
    const ext = file.slice(file.lastIndexOf("."));
    if (!EXTENSIONS.has(ext)) continue;
    const rel = relative(root, file).split(sep).join("/");
    if (ALLOWED_FILES.has(rel)) continue;
    for (const hit of findColourLiterals(readFileSync(file, "utf8"))) {
      problems.push({ file: rel, ...hit });
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = lintTree(process.cwd());
  if (problems.length > 0) {
    console.error("Colour literals found. Use a semantic token from src/styles/tokens.css instead:\n");
    for (const p of problems) console.error(`  ${p.file}:${p.line}  ${p.text}`);
    process.exit(1);
  }
  console.log("token-lint: no colour literals outside tokens.css");
}
