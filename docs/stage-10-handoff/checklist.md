# Implementation checklist (proposed for approval)

Approving this file means: build in this order, meet these gates, and use `tokens.css` + [components.md](components.md) as the source of truth.
Phase 1 = local build and test. Phase 2 (deployment) items are listed at the end and are **not** started.

> **Pending update:** Stage 11 adds Dashboard, My Projects, Documentation and Configuration, and the build order must follow the stated priority (design system, Studio, Dashboard/My Projects, landing, Admin, validation) with approval after every milestone. This file will be reissued after Stage 11 is approved; until then M3 below reads as "shell + minimal project opening".

## 0. Preconditions (before the first commit of code)
- [ ] Answers to the 5 inputs in [README.md](README.md#2-inputs-needed-before-coding-starts-phase-1) (library name, last-edited field, version↔language, timing fields, job stage names).
- [ ] Decide: Storybook or an in-app `/dev/components` page for the component review.
- [ ] Confirm the stack below (or change it).
- [ ] Create a `.gitignore` and decide the branch strategy (feature branches, PRs into `main`).

## 1. Stack (recommended)
Next.js App Router + TypeScript · CSS variables from `tokens.css` (plus CSS Modules or Tailwind mapped to the tokens; no hard-coded values) · `next/font` for Bricolage Grotesque, Inter, JetBrains Mono, Noto Sans (+ Devanagari), self-hosted · `lucide-react` · Playwright (E2E + axe) · Vitest + Testing Library (components) · ESLint + Prettier + a token-usage lint rule · API client generated from the backend's OpenAPI document.
Frontend and backend stay separate; the only link is HTTP with `API_BASE_URL` from config (works for `localhost` now and a cloud host later).

## 2. Proposed frontend structure
```
frontend/
  app/
    (app)/layout.tsx                 shell: top bar, job bar, toasts
    (app)/page.tsx                   Projects
    (app)/projects/[id]/{setup,script,result}/page.tsx
    (app)/models/  (app)/account/  (app)/admin/...
  components/   ui/ (primitives)  domain/ (Timeline, SegmentCard, ...)
  lib/          api/ (client, hooks)  jobs/ (polling)  i18n/  a11y/
  styles/       tokens.css  globals.css
  tests/        e2e/  a11y/
```

## 3. Milestones and exit criteria
| # | Milestone | Scope | Exit criteria |
|---|---|---|---|
| M1 | Foundation | Scaffold, tokens, theme, fonts, Lucide, lint, CI, API client, error mapping | Blank shell in light and dark; token lint passes; axe clean. **Delivered, awaiting approval** (see frontend/README.md) |
| M2 | Component library (batch 1-3) | Components per build order 1-3 | All states pages; role and keyboard tests; axe clean; both themes **Delivered, awaiting approval.** Deferred by dependency: Combobox (M4), FileDropZone (M3), ScriptLineEditor (M5), custom icons (lip-sync, versions) |
| M3 | Shell + Projects | Top bar, tab bar, job bar, toasts, Projects, Create project, search and filters, states | Parity rows for Videos ticked; responsive at 390/820/1280; empty/loading/error done |
| M4 | Setup | All sections, model picker, consent, timing, footer bar | Parity rows ticked; blocked-reason copy; autosave |
| M5 | Script (part 1) | Toolbar, line cards, player, edit, select, missed speech, split/join, previews, autosave + Save edits | Parity rows ticked except timeline; read-only while dubbing |
| M6 | Script (part 2) | Timeline: render, zoom, seek, drag edges, keyboard model, phone view | Keyboard and pointer parity; no overlaps; announcements verified |
| M7 | Result | Player, compare toggle, downloads, versions, flagged lines, sync report | Parity rows ticked; deep link Edit → Script line works |
| M8 | Models + Account | Registry viewer mode, preferences, data, about | Same registry component used by admin later |
| M9 | Admin | Monitoring, registry admin mode, config, licences, jobs | Needs backend additions (section 5) |
| M10 | Hardening | Cross-device, a11y gates, performance, regression vs the original prototype | All gates in section 4 pass |

## 4. Quality gates (every milestone)
- [ ] **Parity:** relevant rows of the Stage 01 must-keep list verified in the running app (not just designed).
- [ ] **States:** loading, empty, error and success implemented for each screen.
- [ ] **Responsive:** 360/390/430, 768/820/1024, 1280/1440/1920; landscape phone.
- [ ] **Themes:** light and dark reviewed visually.
- [ ] **Accessibility:** automated axe in Playwright (both themes) with zero serious or critical issues; keyboard-only journey; VoiceOver and NVDA pass on Setup, Script, Result; 200% zoom and 320 px reflow; reduced motion; focus never hidden behind sticky bars.
- [ ] **Performance:** LCP under 2.5 s on a mid phone for Projects; line list virtualised past 100 lines; waveform drawn on canvas from precomputed peaks; no layout shift when skeletons resolve.
- [ ] **Tests:** component tests (roles, keyboard), E2E for the golden path (upload → setup → script → dub → result → download).
- [ ] **Docs:** component page updated; any deviation from the spec recorded in the PR.
- [ ] **No** placeholder links, hard-coded colours, native selects, or inline styles in shipped UI.

## 5. Backend work required (tracked separately)
| Need | For | Phase |
|---|---|---|
| `GET /api/projects` returns status, updated-at, languages dubbed, version count, flagged-line count | Dashboard | 1 |
| Job stage names and structured progress in job responses | Processing panel, job bar | 1 |
| Version carries its language; list versions per project | Result | 1 |
| Timing options exposed as a declared schema | Setup | 1 |
| Waveform peaks endpoint (or documented format) | Timeline | 1 (confirm what exists) |
| Job list and history; installed-models list; system metrics; model parameter schemas; licence records | Admin | 1 |
| Authentication, users, roles, audit log, per-user storage, queue, GPU workers, CUDA engine equivalents | Deployment | 2 |

## 6. Phase 2 (deployment), not started
Sign-in/up/reset screens (not designed) · accounts and roles · data policy and retention · model licence decisions and hosted allow-list · voice-cloning policy and consent records · landing page content (licence, repo, privacy, terms) · cloud storage, queue and GPU workers · monitoring and alerts · security review (uploads, isolation, rate limits).

## 7. Risks
1. **Timeline** (custom, accessible, performant) is the largest single risk: isolate it as M6.
2. Backend data gaps (section 5) can stall M3, M5, M7, M9: confirm early.
3. Model licences may force model changes before launch (hosted).
4. No Figma file or real screenshots exist: the HTML mocks and specs are the design record. If a designer joins, a Figma pass is recommended.
5. Light theme and real devices were never visually reviewed.

## 8. Approval
- [ ] I approve this checklist as the implementation plan. (Date / initials)
- [ ] Inputs 1-5 answered or defaults accepted.
- [ ] Stack confirmed.
