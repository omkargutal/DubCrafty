# 4. Processing status

Long work (import, transcribe + translate, dub + lip sync, model download) is a background **job** (Stage 03). Status must be visible everywhere without trapping the user.

## Three surfaces
| Surface | Where | Detail |
|---|---|---|
| **Job bar** | Global, bottom floating card on every screen | Compact: stage name, percent, estimate, Cancel; click to open the project's screen |
| **Processing panel** | Dashboard, below the Continue card, only when a job exists | Richer list with stage steps; same data |
| **Project card chip** | In the grid | "Dubbing 62%" with working bars |
Also: browser tab title shows progress ("62% Dubbing · DubCrafty") and returns to normal when done; a toast on completion with an action ("View result").

## Processing panel
Card with a header "In progress" and one row per job. (Phase 1: at most one running model job, plus possibly an import. Phase 2: user's jobs and queue position.)

Row anatomy:
| Part | Spec |
|---|---|
| Icon | Working bars (static under reduced motion) |
| Title | "Dubbing and lip sync · Self intro" (link to the project) |
| Stage line | Current stage in words: "Cloning voice · line 4 of 6" (from the job message) |
| Progress | 6 px bar + percent in mono; indeterminate if percent unknown |
| Time | "About 3 min left" only if we can estimate; otherwise "Started 2 min ago". Never invent an ETA |
| Actions | **Cancel** (ghost), confirm if the job has run long (> 1 min): "Cancel dubbing? Lines already made are discarded." |
| P2 | "Queued, #2 in line" with a quiet explanation; "Notify me when ready" |

Stage checklist (expandable "Details"): the known pipeline stages with check, working or waiting icons, for example Transcribe, Translate, Voice, Fit and mix, Lip sync. Names follow the job message; don't show stages the backend doesn't report.

## States
| State | Look |
|---|---|
| Running | As above |
| Queued (P2) | Neutral chip "Queued", position |
| Waiting for a model to download | Info: "Downloading Chatterbox · 1.2 of 2.6 GB" |
| **Failed** | Panel row turns error: x-octagon, "Dubbing failed", reason in plain language, **Retry** and **Dismiss**; stays until dismissed (`role="alert"`) |
| **Cancelled** | Neutral line "Cancelled. Nothing was changed" for 10 s then removed |
| **Complete** | Row becomes success for a few seconds with **View result**, then moves out; toast fires |
| Disconnected | "Reconnecting..." banner; the job continues on the backend, state restores on reconnect |

## Rules
- Job state is read from the backend (reload, second tab and return visits agree).
- Announce stage changes with `aria-live="polite"`, not every percent; errors with `role="alert"`.
- One model job at a time in phase 1: starting another shows a disabled button with the reason and a link to the running job (Stage 03).
- Don't block: the user can browse, search, create projects and open other projects while a job runs. The running project's Script is read-only (Stage 03).
- Reduced motion: no animated bars; static icon and a percent.

## Notifications
P1: toast + tab title. P2: optional email or browser notification when a long job finishes (needs opt-in, in Account > Notifications).
