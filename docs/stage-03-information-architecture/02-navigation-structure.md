# 2. Navigation structure

Two levels, never three: **global** (where in the app) and **workflow** (where in this project).

## Global navigation (desktop)
Top bar, 56 px, always present:

| Left | Centre | Right |
|---|---|---|
| Logo (to `/`) | **Project stepper**, only inside a project | Models, Settings, theme toggle |

Outside a project the centre is empty; the project name appears as a breadcrumb:
`Videos / self-intro-english`. The breadcrumb's "Videos" link is the way back to the library.

## Workflow navigation: the stepper
`Setup → Script → Result`, each step shows one of four states (colour + icon + word, per Stage 02):

| State | Look | Clickable |
|---|---|---|
| Done | Green check | Yes |
| Current | Green ring | n/a |
| Available | Muted number | Yes |
| Locked | Muted + lock, tooltip "Create a script first" | No (explains why) |

Fixes Stage 01 problem 2 (tabs implied free navigation) while still allowing safe jumps backwards.

## Mobile / tablet
| Width | Pattern |
|---|---|
| >= 1024 | Top bar as above |
| 640-1023 | Top bar; stepper compacts to icons + current label |
| < 640 | Top bar shows logo and a menu button (Models, Settings, theme). The stepper becomes a **bottom bar** with three icon+label tabs, thumb reachable. Script's timeline is a separate view, not docked (fixes problem 15) |

Assumption (open question 4 from Stage 01): phones get review, download and light text edits; timeline editing is desktop and tablet only, with a "Best on a larger screen" note.

## Persistent system UI
| Element | Placement | Behaviour |
|---|---|---|
| Job bar | Floating bottom card, above the mobile tab bar, not overlaying content | Shows stage, percent, estimate, Cancel; clickable to jump to where the job belongs; survives route changes and reloads; one model job at a time |
| Toasts | Bottom-left (above job bar) | 6 s, `role="status"` |
| Skip link | First tab stop: "Skip to content" | |

## Keyboard
`g` then `v/s/r` jumps (Videos/Setup/Script... Result) as a later nicety; `Space` plays the selected line; `?` opens a shortcut list. Full list is a Stage 05 deliverable.

## What is *not* in the nav
Per-line actions, downloads, version delete, and language switching live **inside** their screens, not in global navigation.
