# 1. Dashboard overview

Route `/` (signed in). Live mock: [dashboard.html](dashboard.html) → "Overview".

## Anatomy (desktop, content max 1280)
| # | Block | Purpose | Notes |
|---|---|---|---|
| 1 | Top bar | Global nav (Stage 03) | Logo, **Projects**, **Models**, theme, avatar menu. No stepper (no project open) |
| 2 | Page header | Title **Projects** (h1) + primary **New project** button | Button is the single primary action on the page |
| 3 | **Continue** card | Resume the most recently opened project | Thumbnail, name, status chip, *next step* button ("Review script"). Hidden if no projects |
| 4 | **Processing** panel | Any running or failed job | Hidden when idle (see 04) |
| 5 | Summary numbers | Three small stat cards | Projects, Dubbed, Lines to check. Optional; hide on phones |
| 6 | Search and filter bar | Find a project | See 05 |
| 7 | **Projects** grid or list | All projects, newest activity first | Cards from Stage 04; "Recent" is the default sort, not a separate section |

"Recent projects" is the default order of block 7 plus the Continue card, rather than a separate widget, so projects aren't shown twice.

## States
| State | What the user sees |
|---|---|
| **First visit, no projects** | Big upload zone (hero) with three-step explainer (Add video, Choose languages, Review and download), supported formats, data line. No filters, no stats |
| **Populated** | All blocks above |
| **Busy** | Processing panel visible; matching card shows "Dubbing 62%" |
| **Filtered, no results** | "No projects match" with the active filters and a **Clear filters** button |
| **Loading** | Skeleton cards (no spinner) |
| **Backend unreachable** | Full-page error "Can't reach the DubCrafty engine" with Retry (Stage 03) |

## Summary numbers
| Stat | Meaning | Rule |
|---|---|---|
| Projects | Count | Click filters list to All |
| Dubbed | Projects with at least one finished version | Click filters to Dubbed |
| Lines to check | Flagged lines in the latest version of each dubbed project | Click filters to "Needs a look" |
Each is a button with a text label; numbers use mono and tabular figures. Not shown: anything we can't compute (minutes dubbed, credits).

## Responsive
| Width | Layout |
|---|---|
| >= 1024 | Grid 3 columns (4 at >= 1280); Continue card is a wide horizontal card |
| 640-1023 | Grid 2 columns; stats in one row |
| < 640 | Single column; **New project** becomes full-width under the title; Continue card stacked; stats hidden; filters collapse into a "Filters" button opening a bottom sheet |

## Keyboard and accessibility
`/` focuses search · `n` opens New project · one `h1` · cards are one link each with a "..." menu (not nested buttons) · filters announce result counts via `aria-live="polite"` ("12 projects") · skip link to the grid.

## Microcopy
Page title: **Projects** · Empty title: "Dub your first video" · Empty body: "Add a video to get started. You can choose languages next." · Continue label: **Continue** (not "Resume session").
