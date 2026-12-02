# 0. Dashboard: scope, data and decisions

## What this stage designs
The first screen a user sees after signing in, plus the account area. It replaces the "Videos" screen from Stage 03 and extends it with processing status, search and filters, and profile/settings.
Wireframes of the four workflow screens (Setup, Script, Result) are still ahead; this stage covers only the dashboard and account.

## Two phases (from your delivery path)
| | Phase 1: local testing | Phase 2: deployed |
|---|---|---|
| "Signing in" | No sign-in. The dashboard opens directly for the single local user | Sign in / sign up, per-user projects |
| Profile | Hidden or a static "Local user" | Name, email, avatar, sign-in method |
| Account area | Preferences and About only | Plus Profile, Data and privacy, Notifications, Plan (if any) |
| Queue | One job at a time, no queue position | Queue position and estimates |
| Storage | Local disk | Per-user storage and retention |
The design below includes the phase 2 pieces, each marked **P2**, so building phase 1 doesn't require redesign later. Sign-in and sign-up screens themselves are **not designed here** (not in your brief); I'll need them before deployment.

## Terminology
Stage 03 called the library **Videos**. A dashboard item is really a video plus its scripts and versions, so this stage calls it a **Project** and the nav label is **Projects**.
Cards still show the video thumbnail, so users recognise them. Decision for you: keep "Projects", or return to "Videos"?

## Data the dashboard can show today (from the existing API)
| Need | Source | Status |
|---|---|---|
| Name, thumbnail, duration, version count | `GET /api/projects` | Exists |
| Project status (importing, failed, ready, scripted, dubbing, dubbed) | Derived from project data and jobs | Derivable, field names to confirm at scaffold |
| Dubbed languages, last result | Project data / versions | Derivable |
| Active job: title, message, percent, cancel | `GET /api/jobs/{id}`, `POST .../cancel` | Exists |
| Lines flagged in latest version | Sync report | Derivable |
| Last opened / created date | Possibly not stored | **Unknown; may need a small backend addition** |
| Search, filter, sort | Not in API | Done in the browser for phase 1 (tens of projects); server-side in phase 2 |

**Not shown** because the data doesn't exist: usage minutes, credits, storage used, plan, team, activity feed, recommendations. Phase 2 may add storage and plan if you decide on them.

## Principles
1. **Resume first.** The most common return visit is "continue my last project", so that is the first thing on the page.
2. **One primary action:** New project. The next-step button on a project is secondary until it is the only thing on screen.
3. **State is always visible** with colour, icon and word (Stage 04).
4. **Calm when empty and when busy.** First-time users get one clear upload zone; busy users get a compact status panel, not a wall.
5. **Phone usable:** review, resume, download; creating a project works from a phone too.

## Layout summary
Top bar (Stage 03) · Page header with **New project** · Continue card · Processing panel (only when jobs exist) · Summary numbers · Search and filter bar · Projects grid/list.
Account lives at `/account` behind the avatar menu.

## Decisions to confirm
See [README.md](README.md#decisions-i-need-from-you).
