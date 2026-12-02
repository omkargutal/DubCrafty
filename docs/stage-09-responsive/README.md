# Stage 09: Responsive & Interaction Design

Makes the approved screens (Stages 06, 07, 08) work consistently on desktop, tablet and phone, and designs the loading, empty, error and success states.
**Interactive prototype:** [prototype.html](prototype.html). Pick a device, screen and state at the top, then click through the app itself. The responsive app it frames is [app.html](app.html) (it can also be opened alone and resized).
Nothing was removed from earlier stages: this stage changes layout and behaviour per breakpoint, not features.

## Breakpoints and grid (from Stage 04)
| Name | Width | Columns / gutter / margin | Primary input | Used for |
|---|---|---|---|---|
| **Phone** | < 640 | 4 / 16 / 16 | Touch | Review, resume, download, light text edits |
| **Tablet** | 640-1023 | 8 / 24 / 24 | Touch + keyboard | Full editing, timeline in a sheet |
| **Desktop** | >= 1024 | 12 / 24 / 32, content max 1280 | Pointer + keyboard | Full editing, docked timeline |
Mobile-first CSS. Layouts respond to the **container**, not the device name, so split-screen tablets and narrow desktop windows work. Touch targets are at least 44 px with 8 px spacing at < 1024; controls grow from 32 to 40 px on tablet and phone.

## Navigation by device
| | Desktop | Tablet | Phone |
|---|---|---|---|
| Global | Top bar with stepper centred | Top bar, stepper compact | Top bar: logo, breadcrumb, avatar |
| Steps | Stepper in the top bar | Stepper in the top bar | **Bottom tab bar** (Setup, Script, Result) with locked state and reason |
| Primary action | Sticky bar at the bottom (Setup, Script) | Same | Sticky bar **above the tab bar**, full-width button |
| Menus and pickers | Popovers | Popovers | **Bottom sheets** with 48 px rows |
| Tables | Real tables | Tables, horizontal scroll inside their own region | Stack into cards (Stage 04) |
| Dialogs | Centred | Centred | Full-width sheet from the bottom for choices; centred for destructive confirms |
Outside a project (Projects, Models, Admin, Account) the tab bar is hidden.

---

## Layouts per screen
### Projects (Stage 06)
| Desktop | Tablet | Phone |
|---|---|---|
| Grid 3-4 columns, Continue card horizontal, stats row, filter bar in two rows | 2 columns, stats in one row | 1 column, **New project** full width under the title, stats hidden, filters in a **Filters** sheet with a count badge |

### Setup (Stage 07)
| Desktop | Tablet | Phone |
|---|---|---|
| Form column (max 680) + sticky video aside | Video and name card on top (horizontal), form below, single column | Same with a 96 px thumbnail; recipe rows wrap (label above the model) |
| Action bar at bottom | Same | Action bar above the tab bar; disabled reason shown in text |

### Script (Stage 07): the hardest screen
| Region | Desktop | Tablet | Phone |
|---|---|---|---|
| Toolbar | One row | Wraps to two rows | Wraps; secondary actions stay as buttons, count and save state on their own line |
| Video + preview | Sticky left column (400) with selected-line tools | Row above the list: video and its controls left, selected-line tools right | Compact video (max 170 px tall); line tools live in the **line sheet** |
| Line cards | Right column, all actions visible | Full width, all actions visible | Full width; actions collapse to **Preview** and **...**; both open a bottom sheet (Original, Dubbed, Try another take, Split, Join, Line settings, Delete) |
| Timeline | **Docked** at the bottom, collapsible | Hidden by default; **Show timeline** button reveals it above the bar | Separate view via a **Lines / Timeline** segmented control; view-and-seek, with "Edit timing on a larger screen" |
| Missed speech, empty lines | Inline rows | Inline rows | Inline rows |
Edit-in-place never moves the user: switching Lines/Timeline keeps the selected line and playhead.

### Result (Stage 07)
| Desktop | Tablet | Phone |
|---|---|---|
| Main column + 380 aside (downloads, versions) | Single column; downloads and versions after the report | Player, big full-width Original/Dubbed toggle, then content; **Download video** is a sticky bottom bar so the primary action is always reachable |

### Admin (Stage 08)
| Desktop | Tablet | Phone |
|---|---|---|
| Left sub-nav + content; tables | Sub-nav becomes a scrolling tab strip | Read-only essentials: overview tiles, alerts, jobs list with Cancel. Models, configuration and users say "Use a larger screen" |

---

## Loading states
| Rule | Spec |
|---|---|
| **Skeleton, not spinner**, for content of known shape | Cards, form sections, line cards and the player render as `raised` blocks with a slow shimmer; layout does not shift when content arrives |
| Delay | Show a skeleton only if loading takes more than 200 ms; once shown, keep it at least 400 ms to avoid flicker |
| Known progress → bar | Uploads, model downloads, jobs: progress bar with stage text; unknown → moving equaliser bars |
| In-button loading | Label stays, spinner bars replace the icon, width fixed |
| Long waits | After 10 s add a plain line: "Still working. This can take a few minutes for long videos." |
| Accessibility | Container has `role="status"` and an accessible name ("Loading projects"); shimmer stops under reduced motion |
Examples in the prototype: State → Loading on every screen.

## Empty states
Illustration-free (Stage 04): muted mark, one sentence, one primary action, one optional secondary.
| Where | Title | Text | Actions |
|---|---|---|---|
| Projects, first visit | Dub your first video | Add a video to get started. You can choose languages next. | **Choose a video**, drag-and-drop hint |
| Projects, no filter results | No projects match "..." | Lists the active filters | **Clear filters**, New project |
| Script, no speech | No speech was found | We couldn't hear any speech. Check that the video has audio, or add lines yourself. | **Add a line**, Back to Setup |
| Result, no version | No dub yet | Pick the lines to dub on the Script screen, then press Dub and lip sync. | **Go to Script** |
| Jobs / Models / Users (admin) | Per Stage 08 | | |
| Language without script | "No script" chip on its tab | | **Create script** |

## Error states
Principles (Stage 01 FR5): say **what happened**, **what is safe**, **what to do next**. Errors never blame the user, never show raw codes (a "Details" disclosure holds them), and keep user work.
| Class | Surface | Copy example | Actions |
|---|---|---|---|
| Engine/network unreachable | Full-page | "Can't reach the DubCrafty engine. Your projects are safe. Make sure the engine is running, then try again." | **Try again** |
| Validation | Inline under the field | "Enter a name up to 80 characters." | Fix in place |
| Upload/import failed | Card chip + banner | "We couldn't read that video. Try another file." | Retry import, Delete |
| Job failed (setup, dub) | Banner on the screen; full block on Result | "Voice step stopped on line 4: the model ran out of memory. Your script is unchanged." | **Retry**, Change model, Edit script |
| Save failed | Banner on Script; status "Couldn't save" | "Couldn't save your last edit. Your changes are kept on this page." | **Retry save** |
| Download failed | Toast (persistent) | "Couldn't create the download. Not enough free disk space." | Retry |
| Permission / not found | Full-page | "This project isn't available." | Back to Projects |
| Session expired (phase 2) | Dialog | "You were signed out. Sign in to continue." | Sign in, keeps unsaved work |
Rules: `role="alert"` for new errors; focus moves to the error summary only for blocking, full-page errors; persistent until resolved or dismissed; errors keep colour + icon + word.
Examples in the prototype: State → Error on every screen; the Retry buttons clear the error and show a success toast.

## Success notifications
**Pick the lightest channel that works.**
| Channel | Use for | Behaviour |
|---|---|---|
| Inline status text | Autosave ("Saved"), form saved | Next to the control, `role="status"`, fades out |
| **Toast** | Completed background work, one-off confirmations | Bottom-left on desktop, **above the bar on phones**; icon + message + optional action; 6 s, pauses on hover/focus; max 3 stacked; dismiss button; never covers the primary action |
| Page-level success | The big moment: Result "Your dub is ready" | Header with check, one calm 320 ms check draw, no confetti |
| Banner | State that persists ("Dubbing in progress") | Until the state ends |
Toast catalogue (copy):
| Event | Message | Action |
|---|---|---|
| Import finished | "Ready: Self intro. Continue to setup" | Continue |
| Script created | "Script created for Hindi and Marathi." | |
| Dubbing started | "Dubbing started. You can keep browsing." | |
| **Dub finished** | "Version 4 is ready." | **View result** |
| Edits saved (manual) | "Edits saved." | |
| New take | "New take ready for line 2." | Play |
| Download | "Download started: self-intro_hindi_v3.mp4" | |
| Cancelled | "Dubbing cancelled. Nothing was changed." | |
| Model downloaded | "Chatterbox is ready." | |
Errors are never auto-dismissed. Screen readers get `role="status"` (polite) for success and `role="alert"` for errors.

## Interaction design
| Area | Spec |
|---|---|
| Hover / press / focus | Hover +6% tint; press scale .98; focus ring 2 px with 2 px offset on **every** interactive element; no hover-only information (tooltips also on focus) |
| Motion | 120 ms for hover and press, 200 ms for panels and sheets, 320 ms for the success check; `ease-out`; all disabled under `prefers-reduced-motion` |
| Bottom sheets | Rise 200 ms, scrim tap or Esc closes, focus moves into the sheet and returns to the trigger, first row focused |
| Gestures | None are required. Sheet drag-to-close and swipe between Lines/Timeline are optional extras; every gesture has a visible control |
| Line selection | Tap a card to select (updates video subtitle and timeline), tap again to edit; `j`/`k` and `p` on desktop |
| Timeline | Pointer drag on desktop/tablet; keyboard model from Stage 07; phone is view-and-seek |
| Autosave | On edit with a 1 s debounce; status text changes Saving → Saved; failure raises the Save-failed banner |
| Dubbing job | Starts immediately; job card shows stage and percent; Cancel is one tap; completion raises the toast with **View result** |
| Orientation | Layouts hold in landscape on phones (the tab bar and action bar stay; video max height shrinks) |
| Keyboard (desktop) | Space play, `p` preview line, `j`/`k` lines, `[` `]` timeline handle, `O`/`D` original/dubbed, `?` shortcut list |
| Offline/reconnect | "Reconnecting..." banner; the job continues on the backend; state restores on return |
| Safe areas | Bars use `env(safe-area-inset-bottom)` so they clear the home indicator |

## What the prototype does
- **Frames** the app at 1280, 820 and 390 px wide, scaled to fit.
- **Switch** screen and state (Normal, Loading, Empty, Error) and theme from the toolbar.
- **Clickable flow:** Projects → Setup → Continue to script (toast) → Script → Dub and lip sync (simulated progress in the job card, then a "Version 4 is ready · View result" toast) → Result → Download video (toast).
- **Phone-specific:** bottom tab bar, Lines/Timeline control, line action sheet (Preview and ... buttons).
- **Tablet-specific:** Show timeline toggle.
- Retry buttons in error states clear the error. Admin screens keep their own mock ([admin.html](../stage-08-admin/admin.html)); their responsive rules are specified above, not prototyped.

## Device test matrix (for implementation, Stage 10)
Phone 360, 390, 430 portrait and 844 landscape; tablet 768, 820, 1024; desktop 1280, 1440, 1920; Safari, Chrome, Firefox, Edge; 200% text zoom; light and dark; reduced motion; keyboard only; VoiceOver and NVDA on the key flows.

## Decisions for you
1. **Phone editing scope:** line text and preview editable, timeline view-only. OK (Stage 03 assumption), or full timeline editing on phones?
2. **Bottom tab bar** for project steps on phones (instead of a top stepper). OK?
3. **Sticky Download bar** on Result for phones. OK?
4. **Toast position** bottom-left on desktop; above the bars on phones. OK?
5. **Skeleton thresholds** (show after 200 ms, hold 400 ms). OK?
6. **Admin on phones** as read-only essentials. OK?

## Verified, and not
- Verified: rendered in headless Chrome at 390, 820 and 1280 px; I looked at the phone Script and Result screens, the phone Projects loading state, the tablet Setup and the tablet Script. The first tablet render exposed a misplaced video-controls layout, which I fixed and re-checked on tablet Setup only.
- Not verified: the desktop render of the new app, the empty and error states visually, the line bottom sheet, the dubbing simulation and toasts in a browser session, light theme, real devices, screen readers, landscape phones. Behaviour described above for those is specified, not tested.
