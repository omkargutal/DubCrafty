# 2. Create project

Entry points: **New project** button (header), the first-visit upload zone, dragging a file anywhere on the dashboard, `n` key, and an empty-state action.
Goal: reach Setup with **one deliberate action** (the file), keeping to Stage 01 FR2.

## Flow
1. User picks or drops a video (drop works over the whole page; the page shows a full-height drop overlay "Drop to add your video").
2. **New project dialog** opens (form dialog, 520 wide) only if the user clicked the button; if they dropped a file, the dialog is skipped and the upload starts immediately.
3. Upload starts. A project card appears at the top of the grid with status **Importing** and a progress bar.
4. When import finishes the user sees a toast "Ready: Self intro. Continue to setup" and the card's next step becomes **Continue setup**. If the user stayed on the dashboard and it was their only upload, auto-open Setup after 2 s unless they moved the mouse or typed (cancellable).
5. Failure: card shows **Import failed** with the reason and **Retry import** and **Delete**.

## New project dialog
| Part | Spec |
|---|---|
| Title | New project |
| Drop zone | `xl` radius dashed, "Drag a video here or **choose a file**" · MP4, MOV, MKV, WebM · up to 2 GB (local limit; hosted limit to be set, P2) |
| Selected file | Row: name, size, duration (after read), Remove |
| Project name | Optional text field, defaults to the filename without extension, editable later in Setup |
| Privacy line | Phase 1: "Stays on this computer." P2: "Your video is used only to make your dub. How long we keep it: [policy]." |
| Actions | Cancel (secondary) · **Add video** (primary, disabled until a file is selected, reason shown) |
Source language and targets are **not** asked here; Setup handles them with defaults. Keeping the dialog to a file and a name is what makes the path short.

## Validation (before upload starts)
| Case | Message |
|---|---|
| Not a supported format | "That file type isn't supported. Use MP4, MOV, MKV or WebM." |
| Over the size limit | "That video is 3.1 GB. The limit is 2 GB. Try compressing it first." |
| No video track / unreadable | "We couldn't read that video. Try another file." |
| A model job is running | Not blocking: import is allowed; only model jobs are one at a time |
| Duplicate name | Allowed; names don't need to be unique (cards show date to tell them apart, fixing Stage 01 problem 4) |

## Progress and control
- Upload progress (percent, size uploaded), then import ("Preparing video") as a second stage; both visible on the card.
- **Cancel** during upload removes the project; during import it stops and offers Delete.
- P2: resumable uploads (network drops on mobile), and uploading continues if the tab stays open; closing the tab warns "Upload in progress".
- Multiple files: **one at a time** in phase 1 (one job at a time). If several are dropped, accept the first and say "Add videos one at a time for now." P2 may queue.

## Accessibility
Drop zone is also a real button (keyboard and screen readers get "Choose a file"); progress is a `progressbar` with live updates throttled; dialog follows Stage 04 focus rules.

## Not included
Importing from a URL or YouTube (out of scope per Stage 01), batch creation, templates.
