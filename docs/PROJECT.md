# DubCrafty: project documentation

Living document. **Updated at the end of every stage**. For the stage-by-stage design work see
[00-roadmap.md](00-roadmap.md); this page is the single place to understand the project as it stands now.

_Last updated: 2 Dec 2026, after Stage 06 delivery._

## 1. What DubCrafty is
Video dubbing with lip sync, built on open-source models. A video is transcribed, translated, voiced (optionally cloning the speaker's voice)
and lip-synced. It is built on an existing local prototype's pipeline, with a new identity and a Next.js frontend.

> **Direction, 2 Dec 2026:** DubCrafty will be **deployed as a website running many open-source models in the cloud**, but it is
> **built and tested locally first**, then deployed. Two phases: (1) local build and test on the owner's Mac with the existing backend;
> (2) cloud deployment (accounts, GPU workers, queue, storage, data policy, model licences). Stages 01-04 describe phase 1 and remain valid for it;
> items that only matter for phase 2 are listed in section 4b and
> [stage-05-landing-page/08-hosted-implications.md](stage-05-landing-page/08-hosted-implications.md).

**Differentiators to protect (updated):** open models named and licensed, per-line control and editing, versions for A/B comparing models,
honest per-line sync report, clear data handling. ("Fully local/private" no longer applies.)

## 2. Status
| Stage | Topic | Status |
|---|---|---|
| 01 | Product Discovery & UI Audit | Approved |
| 02 | Brand Identity & Design Direction | Approved |
| 03 | Information Architecture | Approved |
| 04 | Design System | Approved |
| 05 | Landing Page Design | Approved |
| 06 | User Dashboard Design | Delivered, awaiting approval |
| 07+ | Workflow wireframes (proposed), hi-fi, scaffold, components, screens, QA | Not started; plan to be revised for the hosted model |

## 3. Repository layout
```
DubCrafty/
├── frontend/   Next.js app (UI only). Empty until the scaffold stage.
├── backend/    Separate Python service (API + pipeline). Not Next.js API routes.
└── docs/       This documentation
```
Rule: the only contract between frontend and backend is the HTTP API. No UI in backend, no model code in frontend.

## 4. Product decisions so far
| Area | Decision | Source |
|---|---|---|
| Scope | Keep every existing capability (parity) | Stage 01 / 02-functionality-inventory |
| Platform | Phase 1: local-only, no login. Phase 2: hosted cloud service | Stage 01; phased 2 Dec 2026 |
| Backend | Reuse the existing Python backend, but it needs cloud adaptation (CUDA vs Apple MLX, queue, storage, auth) | Stage 01; revised Stage 05 |
| Brand | "D" from five waveform bars; Signal Green `#2DD4A3` + Craft Amber; dark-first | Stage 02 |
| Type | Bricolage Grotesque, Inter, JetBrains Mono, Noto Sans Devanagari | Stage 02 |
| Icons | Lucide plus custom (lip sync, versions) | Stage 02 |
| Accessibility | WCAG 2.2 AA, colour never the only signal | Stage 01, 02 |
| Workflow | Setup, Script, Result inside a project; Videos is the library | Stage 03 |
| New pages | Models, Settings | Stage 03 |
| Mobile | Review, download, light edits; timeline editing on larger screens | Stage 03 (assumed) |
| Dashboard | Library renamed **Projects** (proposed); Continue card, processing panel, status-filter chips, grid/list; one New-project primary action; account at `/account` (replaces `/settings`) | Stage 06 |
| Tokens | Two layers (primitive, semantic), light + dark in `tokens.css`; dark default; 4 px spacing grid; radii 6/10/14/20 | Stage 04 |
| Speakers | 6 validated colours + number badges | Stage 04 |
| Status | Colour + shape icon + word, always; fit statuses mapped to chips | Stage 04 |
| Components | Custom dropdowns (bottom sheets on phones); tables only for comparing values; Cancel-first destructive dialogs | Stage 04 |

## 4b. Deferred to the deployment phase (valid for local testing now)
| Earlier decision | Status |
|---|---|
| Local-only, no login, one model job at a time (Stage 01 NFR, Stage 03 jobs) | Fine for phase 1. Phase 2 needs auth, per-user storage, a job queue on GPUs |
| Out of scope: accounts, cloud, payments (Stage 01) | Out of scope for phase 1; in scope for phase 2 (payments undecided) |
| Differentiator "fully local/private" | True while testing locally; replaced at launch (see section 1) |
| Sitemap without auth/billing pages (Stage 03) | Fine for phase 1; phase 2 needs sign in/up, account, usage |
| Stage 02-04 (brand, tokens, components) | Unaffected |
Stage 01 and 03 are **not being rewritten now**; the phase 2 revision happens when deployment work starts.

**Deploy-ready rules while building locally:** frontend talks to the backend only over HTTP with the API base URL in config; no hard-coded local file paths in the API; model choices come from the catalog, not the UI; keep media behind the backend's storage layer.

## 5. Information architecture (summary)
Routes: `/`, `/projects/[id]/setup`, `/projects/[id]/script/[lang]`, `/projects/[id]/result/[versionId]`, `/models`, `/settings`.
Project states: importing, ready, scripted, dubbing, dubbed. Versions are immutable. One model job at a time, jobs survive reload.
Detail: [stage-03-information-architecture/](stage-03-information-architecture/README.md).

## 5b. Design system (summary)
Tokens in [stage-04-design-system/tokens.css](stage-04-design-system/tokens.css); live reference [components.html](stage-04-design-system/components.html); specs in [stage-04-design-system/](stage-04-design-system/README.md). Components use semantic tokens only.

## 5c. Landing page (summary)
Separate static site (proposed `website/`). Sections: hero, introduction, how it works, features, languages and models, open source and your data, footer. Claims policy: only provable statements; unconfirmed items marked "confirm". Details: [stage-05-landing-page/](stage-05-landing-page/README.md), preview [landing.html](stage-05-landing-page/landing.html).

## 5d. Dashboard (summary)
Route `/`: Projects dashboard (Continue card, In progress panel, summary numbers, search + filters, projects grid/list). Create project = pick or drop a file (+ optional name); languages are chosen in Setup. Status chips map to the Stage 03 state machine with a next-step button per state. Account area at `/account` (Preferences, Data and privacy, About in phase 1; Profile, Notifications, Danger zone in phase 2). Details: [stage-06-dashboard/](stage-06-dashboard/README.md), mock [dashboard.html](stage-06-dashboard/dashboard.html).

## 6. Brand summary
Mark and colours are in [stage-02-brand/](stage-02-brand/README.md); open [brand-board.html](stage-02-brand/brand-board.html) to see them.

## 7. Open questions (carried forward)
00. **Dashboard decisions (Stage 06):** Projects vs Videos naming; "recent" = last edited (needs a timestamp field); keep summary numbers; auto-open Setup after import; phase 1 account scope; sign-in/sign-up screens still undesigned.
0. **Hosted service decisions** (Stage 05): access model (sign-in, free/paid), open-source licence and repo URL, data policy (retention, training, region), whether non-commercial models (Wav2Lip, NLLB, OmniVoice) can be used in a hosted service, voice-cloning misuse policy, launch scope.
1. ~~Local-only forever, or hosted someday?~~ Answered: hosted. (Stage 01 Q1)
2. Confirm backend reuse, not rewrite. (Q2)
3. Existing brand assets or tone from you? Assumed none. (Q3)
4. Mobile scope: review-only vs full editing; assumed review + light edits. (Q4)
5. Full language list or a highlighted shortlist? (Q5)
6. Figma: push styles into a Figma file? Needs your file. (Stage 02)
7. Personas in Stage 01 still marked "assumed".

## 8. Assumptions to verify
- Reference-site analysis is from general knowledge, not live research.
- Project state names are derived from existing API data; exact fields to be confirmed against the backend.
- Logo SVGs are direction-level; wordmark text needs outlining before launch.

- Several current models are non-commercial (Wav2Lip, NLLB, OmniVoice weights) and may not be usable in a hosted service. Not legal advice; needs review.
- Dashboard mock uses made-up sample projects; the "last edited" timestamp and exact job stage names are not confirmed in the backend.
- Hosted service does not exist yet; landing page claims about it are drafts.
- Design system verified for contrast by script and visually in dark theme only; light theme, screen readers and real devices untested.

## 9. Documentation index
| Path | Content |
|---|---|
| [00-roadmap.md](00-roadmap.md) | 10-stage plan and status |
| [stage-01-discovery/](stage-01-discovery/README.md) | Audit, inventory, references, requirements, UI problems |
| [stage-02-brand/](stage-02-brand/README.md) | Logo, colour, type, icons, components, moodboard, brand board |
| [stage-03-information-architecture/](stage-03-information-architecture/README.md) | Sitemap, navigation, page hierarchy, journeys, workflow |
| [stage-04-design-system/](stage-04-design-system/README.md) | Tokens, type, spacing, buttons, inputs, dropdowns, modals, tables, cards, status, live component page |
| [stage-05-landing-page/](stage-05-landing-page/README.md) | Landing page sections, claims policy, hosted implications, landing.html preview |
| [stage-06-dashboard/](stage-06-dashboard/README.md) | Dashboard overview, create project, recent projects, processing status, search and filters, account, dashboard.html mock |

History of changes lives in the git commit log, not in this file.
