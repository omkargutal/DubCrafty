# Stage 11: Dashboard, My Projects, Documentation and Configuration

New screens decided after the Stage 10 review: your sitemap adds a separate **Dashboard**, evolves the old Videos screen into **My Projects**, and asks for **Documentation** and **Configuration** now. **Usage and Login/Register stay in phase 2.**
Following your process: this round covers **steps 1-4** only (requirements, references, wireframes, layout review). **No high-fidelity design has been made.** It starts after you approve the structure.

| Step | Activity | Status |
|---|---|---|
| 1 | Define requirements | Done (below) |
| 2 | Study reference designs | Done, from general knowledge, not a live review (below) |
| 3 | Prepare wireframes | Done: [wireframes.html](wireframes.html) (6 screens, desktop and mobile, annotated) |
| 4 | Review layout and hierarchy | **Waiting for you** (questions at the end) |
| 5 | High-fidelity UI | Not started |
| 6 | Add interactions | Not started |
| 7 | Test responsive behaviour | Not started |
| 8 | Approve design | Not started |

## Priority order (recorded from your note)
1. Brand + design system (done, Stages 02 and 04) · 2. **Video Dubbing Studio** (done, Stage 07; highest) · 3. User dashboard (Stages 06 and 11) · 4. Landing page (Stage 05) · 5. Admin and model management (Stage 08, plus configuration here) · 6. Responsive and final validation (Stages 09, 10, and again at the end of Stage 11).
Design order already followed this closely, except that the landing page was designed before the studio. The **build order** will follow your list: foundation and design system, then the Studio (with only the minimal shell needed to open a project), then Dashboard and My Projects, then the landing page, then Admin, then final validation.

## 1. Requirements
### Dashboard (`/`)
| | |
|---|---|
| Purpose | Orient the user and give the next action in one glance |
| Content | Welcome message; project statistics; Continue card; processing jobs; recent activity; quick actions; recent projects |
| Actions | New project (the one primary action), open a project, cancel/retry a job, jump to My Projects with a filter, browse models, read docs |
| Data today | Projects, dubbed, versions, flagged lines, jobs: derivable. **Recent activity needs job history** (already on the Stage 08 backend list). **Not shown:** minutes dubbed, usage, credits (Usage is phase 2) |
| States | First visit (no projects), populated, busy, loading, error |

### My Projects (`/projects`)
| | |
|---|---|
| Purpose | The complete library: find, manage and open any project |
| Content | Search, status filters with counts, language filter, sort, grid or list view, project cards or rows |
| Management | Open, rename, delete (with confirmation), **select several and bulk delete**. Duplicate and archive: later |
| Moves out | The Continue card and the processing panel go to the Dashboard |
| Data | Needs the last-edited time (open input #2 from Stage 10) |
| States | Empty library, no filter results, loading, error, bulk selection |

### Documentation (`/docs`, part of the public website)
| | |
|---|---|
| Purpose | Let users learn, developers integrate, contributors extend (it is an open-source product) |
| Audiences | Use it · integrate it (API, plugins, adding models) · contribute |
| Sections | Getting started · User guide (Projects, Setup, Script, Result, voice cloning, languages, models and licences) · Models (catalog, licences, add a model) · API reference · Architecture (pipeline, how sync works) · Contributing, FAQ, changelog |
| Features | Search (⌘K), left navigation, on-this-page navigation, code blocks with tabs and copy, callouts (note, tip, warning, licence), tables, previous/next, "Edit on GitHub", feedback |
| Content source | Written in the repository (Markdown) and rendered by the website; the API reference is generated from the backend's OpenAPI document so it cannot drift |
| Not in scope now | Versioned docs, translations, interactive API playground |

### Configuration
| Level | Where | What |
|---|---|---|
| **User: processing defaults** | `/account` → Processing | Default languages, recipe, timing, after-dub behaviour. Applies to new projects only. Pre-fills Setup |
| **Model settings** | `/admin/models/[id]` (Stage 08) | Per-model behaviour, resources, storage, health |
| **System** (admin) | `/admin/configuration` | General · Storage and retention · Processing (concurrency, timeout, address) · Models (who may download, plugin policy) · Access and security · Voice cloning and consent · Notifications (P2) · Diagnostics · Danger zone |
Rules: some settings need an engine restart, so the page flags them and offers the action; changes use a sticky save bar with Revert; settings that need data we don't have yet are listed as needing backend support.
Backend impact: a settings store with read/write endpoints (none exists), and restart handling. Phase 1 defaults come from the existing local setup.

## Information architecture changes (supersede Stage 03 and Stage 06 routes)
| Route | Screen | Change |
|---|---|---|
| `/` | **Dashboard** | New. Was the Projects screen |
| `/projects` | **My Projects** | Evolved from the Stage 06 Projects screen |
| `/projects/[id]/...` | Studio | Unchanged |
| `/models` | Models (viewer) | Unchanged |
| `/account` | Preferences, **Processing**, Data and privacy, About | Adds the Processing section |
| `/admin/configuration` | **System configuration** | New |
| `/docs/...` | **Documentation** | New; on the public website, not in the app |
Top navigation (signed in): **Dashboard · My Projects · Models · Docs ↗**; avatar menu: Settings, Admin (admins), and in phase 2 Usage and Sign out.

## 2. Reference study (general knowledge, not a live review)
| Reference | Take | Avoid |
|---|---|---|
| Stripe and Vercel docs | Three-column layout, copyable code with tabs, calm density, strong search | Marketing noise inside docs |
| Docusaurus / Mintlify docs | Sidebar tree, callouts, edit-on-GitHub, prev/next | Over-long sidebars with no grouping |
| Hugging Face docs | Model and library documentation for open-source AI, licence awareness | Sparse navigation |
| Linear and Vercel dashboards | Stat cards that link to filtered lists, activity feed, quick actions | Vanity metrics with no action |
| Google Drive / Dropbox (library) | Select mode with a bulk bar, grid/list toggle, filter chips | Hidden actions behind right-click only |
| macOS System Settings / VS Code settings | Sectioned settings with search, restart-required hints | One endless form |
I can redo this with a live review if you send the sites you prefer.

## 3. Wireframes
[wireframes.html](wireframes.html): Dashboard (plus first-visit), My Projects (grid, list with bulk selection), Docs home, Docs article (plus the sections list and mobile drawer), System configuration, User processing defaults. Each has a desktop and a mobile frame and numbered notes.

## 4. Layout review: please decide
For each, my recommendation is shown. "Agreed" is a valid answer.
1. **Dashboard block order:** welcome, stats, (Continue + Processing | Recent activity), quick actions, recent projects. Recommended. Alternative: quick actions directly under the welcome.
2. **Stat cards:** keep four (Projects, Dubbed, Versions, Lines to check), each linking to a filtered My Projects. OK?
3. **Recent activity** (needs job history): keep on the Dashboard, or leave until the backend supports it?
4. **Quick actions:** four tiles (New project, Review lines to check, Browse models, Read the docs). More or fewer?
5. **My Projects management:** rename, delete and bulk delete now; duplicate and archive later. OK?
6. **Docs location:** part of the public website at `/docs`, content in Markdown in the repo, API reference generated from OpenAPI. OK, or a separate docs site?
7. **Docs layout:** three columns (navigation, article, on this page), hero search on the home. OK?
8. **Docs sections** as listed. Missing anything (for example "Self-hosting", which depends on your open-source decisions)?
9. **System configuration:** one page with a section list, sticky save bar, restart-required banner. OK, or separate pages per section?
10. **User processing defaults** as a new Processing section under Account (separate from Preferences). OK?
11. **Admin nav:** Configuration added as its own item. OK?

## After you approve the structure
Step 5: high-fidelity designs for these six screens in the Stage 02 and 04 look; step 6: interactions; step 7: responsive checks; step 8: your approval. Then I update the Stage 10 handoff (component list gains ActivityFeed, QuickActionCard, DocsNav, OnThisPage, CodeBlock, Callout, SettingsSection, RestartBadge, BulkBar; route map; checklist milestones), and then **M1** starts with your approval after every milestone.

## Verified, and not
- Verified: wireframes render in headless Chrome (checked: Dashboard, My Projects, Docs article, System configuration).
- Not checked visually: Docs home, user processing defaults, mobile frames in a real browser. Sample names and numbers are placeholders. References are not a live review.
