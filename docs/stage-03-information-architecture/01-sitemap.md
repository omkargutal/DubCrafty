> **Revision (Stage 06):** the library at `/` is now the **Projects dashboard** (Continue card, processing panel, search and filters; see `stage-06-dashboard/`), and `/settings` is replaced by **`/account`** (Preferences, Data and privacy, About; Profile and Notifications in phase 2). `/settings` redirects to `/account`. The rest of this sitemap is unchanged.

# 1. Application sitemap

Grounded in the Stage 02 must-keep inventory and the 19 existing API endpoints. New screens beyond the old four are marked **new**.

```
DubCrafty
├── Videos (library)                      /
│   ├── Upload (hero / drop zone)         (in place, no separate page)
│   ├── Video card → open project
│   └── Delete video (confirm dialog)
│
├── Project workspace                     /projects/[id]/…
│   ├── 1 Setup                           /projects/[id]/setup
│   │   ├── Name and languages
│   │   ├── Voice and consent
│   │   ├── Models (collapsed "Advanced")
│   │   └── Timing options (collapsed "Advanced")
│   ├── 2 Script                          /projects/[id]/script/[lang]
│   │   ├── Line list (segment cards)
│   │   ├── Timeline
│   │   ├── Missed-speech list
│   │   └── Line preview (panel)
│   └── 3 Result                          /projects/[id]/result/[versionId]
│       ├── Player (Original / Dubbed)
│       ├── Downloads (video, audio, SRT)
│       ├── Lines to check
│       └── Sync report (expandable)
│
├── Models (new)                          /models
│   ├── Catalog by stage (speech-to-text, translation, voice, audio handling, lip sync)
│   ├── Details: licence, size, commercial use
│   └── Download with progress
│
├── Settings (new, small)                 /settings
│   ├── Appearance (system / light / dark)
│   ├── Privacy and local-only statement
│   └── About, version, open-source licences
│
└── System (not pages)
    ├── Job bar (global, bottom)
    ├── Toasts
    ├── 404 and "can't reach the engine" screen
    └── Confirm dialogs
```

## Why the stepper has 3 steps in the workspace, not 4
Stage 01 described four stages, **Videos → Setup → Script → Result**. Videos is the library, not part of one
project's journey, so inside a project the stepper shows **Setup, Script, Result**, and "Videos" is the way back out (breadcrumb / logo).
This is a refinement of Stage 01; the four screens and all features are unchanged.

## Decisions that need your confirmation
1. **Models becomes its own page** (it only existed inside Setup). Reason: it is a differentiator (Stage 01), model downloads need a home, and Setup stays short. Setup keeps a one-line "model recipe" per stage with a link here.
2. **Settings** is a small new page, needed for the theme toggle and privacy statement. Nothing else goes in it.
3. **No accounts, billing, team or help-centre pages** (out of scope per Stage 01).

## Route table
| Route | Screen | Params / state in URL |
|---|---|---|
| `/` | Videos | none |
| `/projects/[id]` | redirect to the furthest reachable step | |
| `/projects/[id]/setup` | Setup | |
| `/projects/[id]/script/[lang]` | Script | `?line=ID` (deep link), `?t=` (playhead) |
| `/projects/[id]/script` | redirect to first target language | |
| `/projects/[id]/result/[versionId]` | Result | `?view=original\|dubbed`, `?report=1` |
| `/projects/[id]/result` | redirect to latest version | |
| `/models` | Models | `?stage=` |
| `/settings` | Settings | |

URL holds anything a user may want to bookmark or share with themselves (language, version, line); transient UI state does not.
