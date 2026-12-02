# frontend

Next.js (App Router, TypeScript) UI for DubCrafty. UI only: it talks to the Python engine in `../backend` over HTTP and contains no server logic or model code.
Design source of truth: `../docs` (start at `../docs/PROJECT.md`). Build plan: `../docs/stage-10-handoff/checklist.md`.

## Run

```bash
npm install
cp .env.example .env.local   # optional: NEXT_PUBLIC_API_BASE_URL (defaults to http://127.0.0.1:8765)
npm run dev                  # http://localhost:3000
```

`/dev/foundation` shows the tokens, fonts and themes (hidden in production unless `NEXT_PUBLIC_SHOW_DEV_PAGES=1`).

## Quality gates

| Command                                                                                 | Runs                                                                                                               |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run check`                                                                         | lint, token lint, format check, typecheck, unit tests                                                              |
| `npm run test:e2e`                                                                      | production build, then Playwright: behaviour, 360 px reflow, axe (WCAG 2.2 AA) in both themes on desktop and phone |
| CI (`.github/workflows/frontend-ci.yml`) runs all of it on every change to `frontend/`. |

## Conventions

- **Colours only from tokens.** `src/styles/tokens.css` is the source of truth; `npm run lint:tokens` fails on any hex/`rgb()` literal elsewhere. The copy in `../docs/stage-04-design-system/` must stay identical (a test checks it).
- Semantic tokens only in components (`var(--surface)`, never a hue). Sizes, spacing, radii, motion also come from tokens.
- Theme is set on `<html data-theme>` by an inline script before first paint (no flash). "System" follows the OS and falls back to dark, the product default.
- Fonts (Bricolage Grotesque, Inter, JetBrains Mono, Noto Sans Devanagari) are self-hosted by `next/font`.
- Engine calls go through `src/lib/api` (`apiFetch`). Failures are `ApiError`s with plain-language messages (Stage 09 error classes).
- Next.js here is a newer version than most documentation: read `node_modules/next/dist/docs/` before using an API (see `AGENTS.md`).

## Structure

```
src/app/              routes (App Router); layout wraps everything in the shell
src/components/shell/ AppShell, BrandMark, ThemeToggle
src/lib/theme/        theme preference, store, pre-paint script
src/lib/api/          engine client, errors, config
src/styles/           tokens.css, globals.css
scripts/              token lint
tests/                unit setup, e2e + axe
```
