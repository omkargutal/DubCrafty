# 3. Recent projects

The grid/list in block 7 and the **Continue** card. Cards use Stage 04 (video card), extended below.

## Project card
| Part | Spec |
|---|---|
| Thumbnail | 16:9; duration badge bottom-right (mono) |
| Name | `h3`, one line then ellipsis, full name in tooltip and `title` |
| Meta | "Edited 2 hours ago" (relative) with exact date in tooltip · "2 versions" |
| Status chip | See table (icon + word + colour) |
| Language chips | Up to 3 dubbed target languages, then "+2" |
| Primary action | The **next step** button (see table), full-width in the card footer, secondary style (not green; green is reserved for New project) |
| Menu "..." | Open · Rename · Show in list (P2: Duplicate) · Delete... |
The whole card (thumbnail and name) is one link to the furthest reachable step (`/projects/[id]` redirect, Stage 03). The next-step button goes to the same place but labels the action; it is a visible shortcut, not a second target (hidden from the tab order to avoid duplicate stops, announced by the link's accessible name "Review script, Self intro").

## Status, next step and where it leads
| Project state (Stage 03) | Chip | Next-step button | Goes to |
|---|---|---|---|
| importing | Importing, bars + percent | (none; shows progress) | the card is not openable yet |
| import_failed | Import failed (error) | **Retry import** | retries; Delete in menu |
| ready (no script) | Needs setup (info) | Continue setup | Setup |
| scripted | Script ready (neutral) | Review script | Script |
| dubbing | Dubbing 62% (working) | View progress | Script (read-only) |
| dubbed | Dubbed (success) · "3 lines to check" (attention) if flagged | View result | Result |
When a job is running on a project, its chip shows the live percent.

## Continue card
Larger horizontal card for the **most recently opened** project that isn't importing: thumbnail left, name, status, last edited, language chips, big **next-step** button (primary-sized but secondary style) on the right. On phones it stacks. If that project is in the grid too, it still appears in the grid (no hiding, to keep counts correct).

## Grid and list views
| View | Use |
|---|---|
| Grid (default) | Thumbnails help recognition |
| List | Dense: one row per project (thumbnail 64x36, name, status chip, languages, edited, versions, menu). A real table with sortable columns (Stage 04 table rules); stacks into cards on phones |
View choice is remembered per user (local storage in P1; account preference in P2) and held in the URL as `?view=list`.

## Sorting and ordering
Default **Recently edited**. Options: Recently edited, Date created, Name A-Z, Duration (long to short), Status. "Recent" means last edited, not last opened, so a project you just changed jumps up. (Needs a last-edited timestamp; see 00.)

## Delete and rename
- **Rename** in place from the menu (inline field, Enter saves, Esc cancels).
- **Delete** uses the Stage 04 confirm dialog: "Delete 'Self intro, English'? This removes the video, 2 scripts and 3 versions. This can't be undone." Cancel focused. Action disabled while a job on that project is running ("Cancel the running job first").
- After delete, a toast confirms and focus moves to the next card (not to the page top).

## Pagination
Show 24, then **Load more** (button, not infinite scroll, so the footer and keyboard users aren't trapped). Phase 1 expects tens of projects, so this rarely appears.

## Empty and loading
Skeleton cards while loading. Empty is handled by the first-visit state in 01.
