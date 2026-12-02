# 5. Workflow navigation

The rules that decide where the user can go, when, and what happens when they change their mind.

## Project state machine
```
importing ─▶ ready ─▶ scripted ─▶ dubbing ─▶ dubbed
   │ fail      ▲          ▲  │        │ fail     │
   ▼           │          │  └────────┘ cancel   │
 import_failed ┘(retry)   └─────── edit & dub again (new version) ◀┘
```
| State | Meaning | Stepper |
|---|---|---|
| importing / import_failed | Video being prepared | All locked; card shows status |
| ready | Imported, no script | Setup current; Script, Result locked |
| scripted | Script exists for >=1 language | Setup done; Script available; Result locked until a version exists |
| dubbing | Render job running | Script stays editable? **No**, read-only with banner "Dubbing in progress" to avoid conflicting edits |
| dubbed | >=1 version | All available |

(Status is derived from project data the existing API already returns; exact fields are confirmed in the Stage 03+ API contract.)

## Gates
| To enter | Requires | If not met |
|---|---|---|
| Script | A transcribed/translated script | Stepper locked; Setup's Continue creates it |
| Result | At least one finished version | Locked with reason |
| Dub and lip sync | At least one selected line and required models downloaded | Disabled with reason |
| Voice cloning on | Consent checked (and a reference voice if chosen) | Continue disabled with reason |

## Going back: consequences are explicit
| Action | Effect | UI |
|---|---|---|
| Change **models or timing** in Setup after a script exists | Existing script kept; next dub uses them | Quiet note |
| Change **source language** | Script no longer matches | Confirm: "This will remove the current script." |
| **Add** a target language | New script created for it on request | Button "Create script for Marathi" |
| **Remove** a target language | Its script is deleted | Confirm naming what is lost |
| **Start script again** | Whole script discarded | Danger dialog with the project name |
| **Edit lines** after a dub | Old versions unchanged | New dub makes a new version |
| **Delete version / video** | Permanent | Confirm names the item |

Principle: versions are immutable. Nothing a user does silently overwrites a result (Stage 01 strength).

## Cross-screen shortcuts
- Result > a flagged line > **Edit** → Script scrolled to that line, playhead set, line focused.
- Script > "N of M lines" > Dub and lip sync → Result of the new version when the job ends (toast with "View result", not forced redirect).
- Job bar click → the screen the job belongs to.
- Setup > "Change" on a model → anchors into Advanced.

## Jobs and navigation
- Long work is a background **job**; the user may browse the library, Models, or other steps freely (FR4).
- One model job at a time, so every start button checks the job state and explains if disabled.
- Job state is read from the backend, so reload, a second tab and returning later all agree.
- Cancel is always available and says what stays.

## URL and history
Each step is a real route (back button works, refresh keeps place). Language, version and line live in the URL.
Wizard-style "Next / Back" buttons at the bottom of each step mirror the stepper: Setup > **Continue to script**, Script > **Dub and lip sync**, Result > **Download**.

## Accessibility of navigation
Stepper is a `nav` with `aria-current="step"`; locked steps are `aria-disabled` with the reason as accessible text; route changes move focus to the page `h1` and announce it; skip link first; timeline has its own keyboard model (Stage 05).
