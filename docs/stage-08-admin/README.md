# Stage 08: Admin & Model Management

The administrative workspace: **User management, Model registry, Model configuration, Model licensing, Processing jobs, System monitoring.**
Interactive mock: [admin.html](admin.html) (screen switcher at the top). Uses Stage 04 tokens and components, and the Stage 03 conventions.

## Stage 07 decisions carried forward
Stage 07 was approved without per-item answers, so I took my recommended defaults and they stand unless you say otherwise: one version belongs to one language; the timeline is docked and collapsible; autosave plus the kept Save edits button; Compare versions deferred; no "Review before dubbing" popover (start immediately); timing fields to be confirmed against the backend.

## Scope and phases
| Area | Phase 1 (local testing) | Phase 2 (deployed) |
|---|---|---|
| Who is admin | The single local user, always | Roles: Admin, Member |
| Model registry, configuration, licensing | Yes: the same catalog the user already picks from | Plus enable/disable per environment, hosted-use approval |
| Processing jobs | History and the one running job | Queue, many users, priority |
| System monitoring | Machine health: disk, memory, accelerator, models | Plus queue depth, per-worker health, alerts |
| User management | **Hidden** (one user) | Invite, roles, suspend, remove, activity log |

**Access:** admin screens live under `/admin/*` (Stage 03 had none; this stage adds them). Phase 1: reachable from the avatar menu as **Admin**. Phase 2: shown only to admins **and enforced on the server**; hiding the link is not security.

## Information architecture (additions to Stage 03)
```
/admin                    System monitoring (landing)
/admin/models             Model registry
/admin/models/[id]        Model: Overview, Configuration, Licence
/admin/licences           Licence overview (all models)
/admin/jobs               Processing jobs  (?status= &type= &user=)
/admin/users              User management  (phase 2)
```
Left sub-navigation inside the admin area (a `nav` with `aria-current`): Overview, Models, Licences, Jobs, Users (P2), Activity log (P2).
The user-facing **Models** page (Stage 03 `/models`) is the **same registry in viewer mode**: it lists what is enabled, with licence and download state, and no admin controls. One component, two modes, so the two never disagree.

## Data reality (what exists, what the backend must add)
| Screen needs | Exists today | Needed |
|---|---|---|
| Model list: id, stage, label, engine, licence, commercial flag, note, repo, size, languages, clones voice, needs MLX, default | Yes (model catalog) | none |
| Install/download state and progress | Download endpoint and job progress | A "list installed" call |
| Plugin models | Plugin folder, loaded at start | Listing with source and trust state |
| Per-model parameters | A free-form `extra` field per model | Declared schema per engine so the form can be generated |
| Job detail and cancel | `GET /api/jobs/{id}`, `POST .../cancel` | **List/query jobs, job history, stage timings, logs** |
| Licence facts | Licence name and commercial flag; fuller notes in the model guide | Structured licence record (see 4) |
| Machine metrics | None | **System endpoint**: disk, memory, accelerator, queue, uptime |
| Users, roles, audit log | None | All of it (phase 2) |
Anything in the mock beyond the first group is a proposal for the backend, not existing data. Numbers shown in the mock are made up.

---

## 1. User management (phase 2)
**Job:** control who can use the service. **Primary:** Invite user.

| Part | Spec |
|---|---|
| Table | Avatar + name, email, **role** (Admin / Member), **status** (Active, Invited, Suspended), projects count, last active, row menu. Real `<table>`, sortable; stacks to cards on phones |
| Toolbar | Search (name, email), Role filter, Status filter chips with counts, **Invite user** |
| Invite dialog | Email (one or several), role, optional "Allow voice cloning" switch; sends an invite; pending invites show as "Invited" with Resend / Revoke |
| Row actions | Change role · Suspend / Reactivate · Allow or revoke voice cloning · Remove user… |
| Remove dialog | Names the user; asks what happens to their data (delete projects, or transfer to an admin); lists counts; confirm button "Remove Priya" |
| Bulk | Select rows, then Suspend or Remove, with a count in the bar |

**Guardrails:** the last admin cannot be demoted, suspended or removed; you cannot suspend or remove yourself; role changes and removals are confirmed and written to the **Activity log** (who, what, when, target).
**Privacy default:** admins see account metadata only (counts, storage, status), **not** users' videos, voices or scripts. Opening content requires a separate, logged action. (Decision for you; see end.)
**Voice-cloning control:** cloning is the main misuse risk of a hosted service (Stage 05), so it is a per-user permission and can be revoked instantly.
**States:** empty ("Only you so far. Invite a teammate"), loading skeleton, invite failed (reason + retry), no search results.

## 2. Model registry
**Job:** see every model, its state and its terms; install, enable and default them. **Primary:** Add model (admin) / none in viewer mode.

| Part | Spec |
|---|---|
| Stage tabs | **Listen · Translate · Voice · Original audio · Lip sync · Plugins**, each with a count |
| Toolbar | Search; filters: Status (Installed, Not installed, Downloading, Error), Licence (Permissive, Non-commercial, Check), Hardware; **Add model** |
| Table columns | Model (plain name, mono technical id, note), Size, Languages (count; chip list in details), Licence chip, **Commercial** chip (Yes / No / Check, icon + word), Hardware (e.g. "Apple MLX", "CUDA"), Status, **Default** (radio per stage), **Enabled** (switch), row menu |
| Status | Not installed, Downloading 45% (with bar and Cancel), Installed, Update available, **Error** (reason + Retry) |
| Row menu | Open details · Download / Remove files · Verify files · Test model · Set as default · Disable |
| Bulk | Select not-installed models → "Download 3 models (5.1 GB)"; downloads run **one at a time** (existing rule), the rest queue |
| Viewer mode | Same list without Enabled, Default switches and menus; "Download" only where the admin allows users to |

**Add model** (dialog with three paths, matching how the product is extended today):
1. **From Hugging Face** for an engine we already run: repo id, stage, engine; shows detected size and licence from the repo for confirmation.
2. **Plugin file** (JSON): upload or pick from the plugins folder.
3. **External program** (command template with placeholders): with a clear warning "Plugins run programs on your computer. Only add ones you trust." Phase 2: plugins that run commands are **disabled** on hosted servers unless sandboxed.
**Ollama models** appear automatically when Ollama is running, labelled "Detected", and cannot be edited.

**Empty / first run:** if no model for a stage is installed: "Nothing installed for Listening yet. Download Whisper large-v3 turbo (1.6 GB) to start" with one primary button.
**Errors:** download failed ("Not enough disk space: needs 2.6 GB, 1.1 GB free"), network error with Retry, checksum mismatch with Re-download.

## 3. Model configuration (`/admin/models/[id]` > Configuration)
**Job:** control how a model behaves. Changes apply to **new jobs only**; running jobs are unaffected (stated on the page).

| Group | Fields (data-driven from the engine's declared schema; confirm at scaffold) |
|---|---|
| Availability | Enabled for users · Default for its stage · Visible in the Setup picker |
| Languages | Supported (read-only, from catalog) · Optional restriction ("offer only these") |
| Behaviour | Engine parameters that exist today in `extra` (for example translation family, quantization/variant) plus defaults for **voice attempts per line** and **maximum speed-up** that pre-fill the Setup timing options |
| Resources | Device (Apple GPU / CUDA / CPU), estimated memory, max concurrent runs (default 1), timeout |
| Storage | Location, size on disk, **Verify files**, **Remove files**, Pin revision (phase 2) |
| Health | **Test model**: runs a short built-in sample as a job and reports pass/fail, time and memory |

Form rules (Stage 04): labels above, helper text with units, validate on blur, **Save changes** disabled until something changes, **Revert** restores the saved values, "Saved" confirmation, leave-guard for unsaved edits. Dangerous values (timeout 0, concurrency above memory estimate) show an inline warning, not a block.
Tabs on the model page: **Overview** (what it does, size, languages, usage count, last used), **Configuration**, **Licence**.

## 4. Model licensing information
**Job:** make usage rights unmistakable, per model and across all models. This matters most for hosting: several current models forbid commercial or hosted use (Stage 05).

**Per-model Licence tab**
| Field | Content |
|---|---|
| Licence | Name and identifier (for example MIT, Apache-2.0, CC-BY-NC-4.0, "Research / non-commercial"), link to the licence text and to the source repo |
| Plain-language summary | "You may use and change it, including commercially, if you keep the notice." / "Non-commercial use only." Written by us, marked "Summary, not legal advice" |
| **Commercial use** | Yes / No / Check, with icon and word |
| **Allowed in a hosted service** | Yes / No / Needs review, separate from the above because "commercial" and "offering as a service" can differ. Shows reviewer, date and notes |
| Obligations | Attribution, share-alike, notice file, field-of-use limits |
| Restrictions | e.g. "Weights are CC-BY-NC" or "face parser trained on non-commercial data" (dependency notes) |
| Last checked | Date (the model guide currently says 30 Nov 2026) and source |
| Acknowledgement | In hosted mode, enabling a non-commercial or "Check" model requires an admin to **acknowledge the licence** in a dialog; the acknowledgement is recorded (who, when) |

**Licences overview** (`/admin/licences`): one table grouped by licence class (Permissive, Copyleft/share-alike, Non-commercial, Unknown), with the **Allowed in hosted service** column and a filter "Blocked for hosting". A button **Export third-party notices** generates the notices file used by the footer (Stage 05).
**User-facing:** the model picker shows the same chips (Stage 04) so users see terms before they choose.
**Defaults (from the current catalog, for your review):** permissive and enabled: Whisper (MIT), Hy-MT2 (Apache-2.0), M2M100 (MIT), Chatterbox (MIT), Qwen3-TTS (Apache-2.0); non-commercial: NLLB (CC-BY-NC), OmniVoice (CC-BY-NC weights), Wav2Lip / Wav2Lip GAN (research); check: Demucs (MIT, repo archived), MuseTalk (MIT with caveats). In hosted mode, non-commercial models are **disabled by default** until a licence decision is recorded.

## 5. Processing jobs
**Job:** see what is running and what happened. **Primary:** none (monitoring), with Cancel and Retry on rows.

| Part | Spec |
|---|---|
| Toolbar | Search project; Status chips (Running, Queued, Failed, Succeeded, Cancelled) with counts; Type select (Import, Transcribe and translate, Dub and lip sync, Model download, Model test); User (P2); Date range |
| Table | Job (type + project link), User (P2), Models used, Status chip, Progress, Started, Duration, row menu |
| Row actions | View details · Cancel (running/queued) · Retry (failed) · Copy diagnostics |
| Detail drawer (420) | Header status; **stage timeline** with duration per stage; models and settings used; error in plain words with the suggested fix; log excerpt (monospace, copy button, secrets stripped); Retry / Cancel |
| Queue (P2) | Queue position and wait estimate; pause intake; cancel all queued for a user |
| Retention | History kept for N days (setting), older rows removed |
Existing rule kept: **one model job at a time** in phase 1; the page says so when a job is queued behind another.
**States:** empty ("No jobs yet"), loading, a stuck job (running longer than 3x its stage's typical time) shows an attention chip "Taking longer than usual" with Cancel, backend unreachable banner.

## 6. System monitoring (`/admin`)
**Job:** is everything healthy, and what needs attention. Calm, glanceable, not a wall of charts.

| Block | Content |
|---|---|
| Status header | One sentence and chip: "All systems normal" / "2 things need attention" |
| **Tiles** | Engine (Running, uptime), Running and queued jobs, Failed in the last 24 h, Disk (used / free, split models vs projects), Memory in use, Accelerator (Apple GPU / CUDA) utilisation |
| **Charts** (two, single series, brand colour) | **Jobs per day** (columns, last 14 days) and **Average time per stage** (horizontal bars). Each has a hover tooltip, a Table view toggle and no legend (one series) |
| Models | Loaded models and memory each, with Unload |
| Health checks | ffmpeg present, models folder writable, free disk above 10 GB, backend reachable, each pass/fail with icon + word |
| **Alerts** | List: disk below threshold, download failed, job stuck, model failing its test. Each has severity icon + word, time, and a fix action |
| Phase 2 | Per-worker health, queue depth over time, error rate, optional notifications to email |
Status colours follow Stage 04 and are never colour alone. Charts follow the data-viz rules: one axis, thin marks, 4 px rounded ends on a flat baseline, recessive grid, selective labels, values also in the table view.

## Cross-cutting
- **Layout:** admin is desktop-first: left sub-nav 220, content max 1280. Tablet: sub-nav collapses to a tab bar. **Phones:** monitoring tiles, alerts, and the jobs list (with Cancel) only; configuration and user management say "Use a larger screen".
- **Safety:** destructive actions (remove files, remove user, cancel all) use the Stage 04 confirm dialog naming the item and its consequences; every admin change is written to the activity log (phase 2).
- **Accessibility:** one `h1` per screen; real tables with captions and `aria-sort`; switches have labels stating the result; status = icon + word; charts have a table alternative; drawer and dialogs follow Stage 04 focus rules; live regions announce download progress by milestone, not every percent.
- **Microcopy:** plain and specific: "Needs 2.6 GB, 1.1 GB free", not "Insufficient resources".

## Decisions for you
1. **Admin privacy:** admins see account metadata only, not users' videos or scripts; content access is a separate logged action. OK?
2. **Hosted default for non-commercial models:** disabled until a licence decision is recorded and acknowledged. OK, or should they be removed from the hosted catalog entirely?
3. **Models page:** one registry shared by users (viewer mode) and admins (admin mode). OK?
4. **Phase 1 admin = the local user:** no role system until accounts exist. OK?
5. **Backend additions** this design needs (job list and history, installed-models list, system metrics, declared parameter schemas) are real work. Accept them as requirements for the build?
6. **Roles:** Admin and Member only, or also a read-only Viewer?
7. **Plugins that run commands** are disabled on hosted servers. OK?

## Verified, and not
- Verified: the mock renders in headless Chrome; model names, licences, sizes and fields come from the existing catalog and model guide; job behaviour follows the existing job API.
- Not verified: any backend endpoint beyond those listed as existing; real metrics (all numbers, users and jobs in the mock are made up); light theme, phones, screen readers; legal accuracy of licence summaries (they need review; this is not legal advice).
