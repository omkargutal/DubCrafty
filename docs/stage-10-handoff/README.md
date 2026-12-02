# Stage 10: Design Validation & Development Handoff

| Deliverable | Where |
|---|---|
| Final screen review | This file, sections 1-3 |
| UI consistency audit | [audits.md](audits.md), part A |
| Accessibility review | [audits.md](audits.md), part B |
| Component specifications | [components.md](components.md) |
| Design documentation | This file, section 5, plus [../PROJECT.md](../PROJECT.md) (index, decisions, final routes) |
| Approved implementation checklist | [checklist.md](checklist.md) (becomes "approved" when you approve it) |

## 1. Verdict
**Ready to start implementation of phase 1 (local build), with 5 small inputs needed first** (section 2) and **no blockers for the screens that need no new backend data**. Phase 2 (deployment) is **not** ready: it depends on decisions only you can make (access model, data policy, model licences, voice-cloning policy) and on screens that were never designed (sign in and sign up).

What validation found and changed in this stage:
| Finding | Severity | Action |
|---|---|---|
| Dark theme control border on raised surfaces measured **2.95:1** (needs 3:1); affects secondary buttons and segmented controls | Real defect | **Fixed** in tokens: `#5B6A82` → `#64738B` (3.4 to 4.0:1) |
| Speaker badge text was dark on dark speaker colours in the light theme: **2.96 to 3.5:1** (needs 4.5:1) | Real defect | **Fixed**: new `--on-speaker` token (white in light, near-black in dark); mocks updated |
| PROJECT.md summarised stale routes (`/settings`, no `/admin`, `/account`) | Doc inconsistency | **Fixed** (section 5 below) |
| Mocks use native `<select>`, hand-drawn icons, inline styles, and duplicate component CSS | Mock shortcuts, not design decisions | Listed in the audit; implementation must follow Stage 04 rules, not the mocks |
| Automated axe-core scan | Not run | The tool was blocked (it needs a script download); replaced by first-party DOM checks. **Re-run axe in the build** (checklist gate) |

## 2. Inputs needed before coding starts (phase 1)
Defaults I assumed are shown; say "agreed" or change them.
| # | Question | Default assumed | Why it matters |
|---|---|---|---|
| 1 | Library name: **Projects** or Videos | Projects | Nav, routes, copy |
| 2 | Does the backend store a **last-edited** time per project? If not, may we add it? | Add it | Sorting "Recent" (Stage 06) |
| 3 | Is one version tied to **one language**? | Yes | Result tabs and version list (Stage 07) |
| 4 | Exact **timing options** the backend accepts (speed-up limit, voice attempts, lip delay?) | As in the model guide | Setup Timing options form |
| 5 | **Job stage names** the backend reports during import, transcribe, dub | Unknown | Processing panel, job bar, stage timeline |

## 3. Final screen review
Status: **Ready** = design complete for build; **Ready, gaps** = buildable but a listed piece is missing; **Needs input** = depends on a decision or data.
| Screen / area | Design source | Status | Notes and gaps |
|---|---|---|---|
| Landing page | Stage 05 · `landing.html` | Ready, gaps | Needs licence + repo URL, data policy, Privacy/Terms pages, a real demo. Separate static site |
| Projects dashboard | Stage 06 · `dashboard.html` | Ready, gaps | Needs input #2. Auto-open-after-import choice defaulted |
| Create project dialog | Stage 06 | Ready | Phase 1: no limits beyond 2 GB |
| Setup | Stage 07 · `studio.html` | Ready, gaps | Needs inputs #4. **Missing**: the model Change picker and Add-language combobox are specified, not mocked |
| Script | Stage 07, 09 · `studio.html`, `app.html` | Ready | Highest risk. Timeline editing and keyboard model are specified, not prototyped. Needs backend waveform data format (see checklist) |
| Result | Stage 07, 09 | Ready, gaps | Needs input #3. Compare versions deferred |
| Account (Preferences, Data, About) | Stage 06 | Ready | Profile, Notifications, Delete account are phase 2 |
| Models (viewer) | Stage 08 (viewer mode of registry) | Ready, gaps | Specified as a mode, not separately mocked |
| Admin: overview, registry, config, licence, jobs | Stage 08 · `admin.html` | Needs input | Needs backend additions (metrics, job list, installed models) |
| Admin: users, activity log | Stage 08 | Phase 2 | Needs accounts |
| Sign in, sign up, reset password, session expiry | **Not designed** | Missing | Required before deployment; not needed for phase 1 |
| System: toasts, job bar, dialogs, sheets, skeletons, empty/error | Stage 04, 09 | Ready | |
| 404, "can't reach engine" | Stage 09 | Ready | |
| Responsive (phone, tablet, desktop) | Stage 09 · `prototype.html` | Ready, gaps | Light theme and real devices never reviewed visually |

**Never done in this project (be aware):** a visual review of the **light theme** on most mocks; real-device testing; screen-reader testing; a Figma file (the design lives as docs plus HTML mocks); real screenshots or a demo clip for the landing page.

## 4. Parity check against the Stage 01 must-keep list (final)
Every item in `stage-01-discovery/02-functionality-inventory.md` is mapped to a screen. Result: **no item is missing from the design.**
| Group | Where it lives | Note |
|---|---|---|
| Videos: upload, library, delete, open, retry import | Projects, Create project | |
| Setup: rename, languages, voice + consent, per-speaker reference, models, details, timing, Continue, Start again | Setup | Models gain plain names; technical names kept |
| Script: language switch, lines, select, warnings, add/translate/missed speech, split/join, edge drag, line settings, preview, timeline, translate again, Dub with count, Save | Script | **Save edits kept** alongside autosave |
| Result: versions, player, toggle, downloads, flagged lines, missed speech, sync report | Result | |
| Cross-cutting: job bar, toasts, one model job, model download with progress, plugin models, local-only guard, routing | Shell, Models, Admin | Local-only guard is a backend concern (kept in phase 1) |
Parity is a **design** statement; it can only be proven when the build is tested against it (checklist gate).

## 5. Design documentation
**Source of truth, highest first:** `tokens.css` → component specifications ([components.md](components.md)) → screen specs (stage READMEs) → HTML mocks. The mocks **illustrate** and use shortcuts (native selects, inline styles); where a mock and a spec disagree, the spec wins.
| Need | Read |
|---|---|
| Overview, status, decisions, open questions | [../PROJECT.md](../PROJECT.md) |
| Why each decision was made | Stage folders 01-09 |
| Look and feel | `stage-02-brand/brand-board.html`, `stage-04-design-system/components.html` |
| Every screen and state | `stage-09-responsive/prototype.html` (clickable), Stage 06-08 mocks |
| Build order and quality gates | [checklist.md](checklist.md) |

**Final route map** (supersedes the Stage 03 list):
```
/                                   Projects dashboard (+ first-visit state)
/projects/[id]                      redirects to the furthest reachable step
/projects/[id]/setup
/projects/[id]/script[/[lang]]
/projects/[id]/result[/[versionId]]
/models                             Model registry (viewer mode; admin mode under /admin)
/account                            Preferences, Data and privacy, About   (/settings redirects here)
/admin                              System overview
/admin/models  /admin/models/[id]  /admin/licences  /admin/jobs
/admin/users  /admin/activity       (phase 2)
```
**Glossary:** *Project* = a video plus its scripts and versions. *Script* = the lines for one target language. *Line* = one timed piece of speech. *Take* = one generated voice attempt for a line. *Version* = one finished dub (immutable). *Recipe* = the set of models used ("How it will be dubbed"). *Job* = a background task (import, transcribe, dub, download, test).
