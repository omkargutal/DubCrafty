# Stage 07: Video Dubbing Studio

Redesign of the four workflow screens: **Videos, Setup, Script, Result**. Interactive mock: [studio.html](studio.html) (open in a browser; switch screens and states at the top).
Builds on the Stage 03 routes and state machine, the Stage 04 components and tokens, and the Stage 06 dashboard.

## Decisions that shape every screen
1. **Preview first.** The video is visible on Setup, Script and Result. Original vs dubbed is one control everywhere.
2. **Progress is explicit.** Project shell with a stepper (Setup, Script, Result) and a single primary action per screen, always in the same place.
3. **Hierarchy over fields.** Must-set items first; models and timing are collapsed under Advanced (FR3). Model jargon is translated into plain names with the technical name secondary.
4. **Script is a workspace, not a form.** Line cards on one side, video and selected-line tools on the other, timeline docked at the bottom. Nothing competes for the same space.
5. **Result is about judging and delivering.** Big comparison control, one obvious download, flagged lines as a short grouped list.
6. **Versions never overwrite.** Re-dubbing creates a new version (Stage 03).

## Shared project shell
| Part | Spec |
|---|---|
| Top bar | Logo, breadcrumb `Projects / <name>` (name renames inline), **stepper** centred, avatar menu right (Stage 03/06) |
| Stepper | Setup, Script, Result with done / current / available / locked states, colour + icon + word. Locked items explain why |
| Content | Max 1280, 16/24/32 gutters (Stage 04). Script uses full width |
| Footer action bar | Sticky on Setup and Script: left = status or the reason the primary is disabled; right = the one primary action |
| Job bar | Floating, above the footer bar (Stage 04/06) |
| Phones | Stepper becomes a bottom tab bar (3 tabs); action bar sits above it |

---

## 1. Videos
This is the Stage 06 **Projects dashboard** ([dashboard.html](../stage-06-dashboard/dashboard.html)); it is not redesigned twice. The studio mock includes a compact version so the journey can be clicked end to end.
Additions in this stage: opening a card goes to its **furthest reachable step** (Setup for new, Script when a script exists, Result when dubbed), and the card's next-step button names it. Everything else (create, delete with confirmation, retry import, filters, empty state) is as in Stage 06.

---

> **Revision (2 Dec 2026):** timing options are now three choices (Preserve Original Timing by default, Natural Speech, Fit Original Duration) instead of the speed-up and attempts fields below; versions are per language (Hindi v1, Hindi v2); job stages and statuses use the names in `stage-10-handoff/README.md`. See that file for the full vocabulary.

## 2. Setup `/projects/[id]/setup`
**Job:** say what to dub and in which languages. **Primary:** Continue to script.

### Layout
Desktop: main column (max 680) with section cards + sticky aside (video preview, name, duration, status). Tablet: aside on top, shorter. Phone: single column, video collapsed to a small card.

### Sections, in order
| # | Section | Content | Priority |
|---|---|---|---|
| 1 | **Languages** | Source language (select). Target languages: chips with remove, plus "Add language" combobox with search; shows only languages the chosen models support, with an explanation for any that are greyed out | P1 |
| 2 | **Voice** | Switch "Use the speaker's own voice". When on: the **consent block** (amber panel, shield icon, plain promise, large checkbox "I have permission to clone this voice") and a **Speakers** list: Speaker 1 row with optional reference voice upload/remove, plus "Add speaker" | P1 |
| 3 | **How it will be dubbed** | Recommended recipe in five rows (Listen, Translate, Voice, Original audio, Lip sync). Each row: plain model name, one-line purpose, mono technical name, **Change** button. A **Show details** button reveals size, licence and commercial-use chips and "downloads on first use" per model | P2 |
| 4 | **Timing options** | Accordion, closed by default. Fields: maximum speed-up (slider with value), voice attempts per line (number), lip delay (when the lip-sync model supports it). Exact list is confirmed against the backend at scaffold | P3 |
| 5 | **Danger zone** | Only when a script exists: **Start script again** (danger outline) with a dialog that lists what is removed | Danger |

Changing **Change** opens a listbox of the stage's models (Stage 04 select) with plain name, purpose, size, licence chips; unavailable models are shown with the reason.

### Footer bar
Left: summary and any blocker, e.g. "Hindi and Marathi · 2 models download first (4.2 GB)". Right: **Continue to script** (starts transcription + translation as a job).
Disabled reasons shown in text: "Add at least one target language", "Confirm voice permission to continue", "Choose a translation model".
If a script already exists, the primary reads **Go to script**, with a secondary **Update script** only when source language or translation model changed (confirm: "This replaces the current script").

### Behaviour and states
- Defaults come from Account preferences (Stage 06) and apply to new projects only.
- Changing the **source language** after a script exists asks to confirm (Stage 03).
- Models not yet downloaded show a download chip; download happens when Continue is pressed, with progress in the job bar.
- Autosave of choices on change ("Saved" in the footer), no separate save button.
- Errors inline (Stage 04); a failed job returns here with a banner: what happened, what to do, Retry.

---

## 3. Script `/projects/[id]/script/[lang]`
**Job:** make every line right. **Primary:** Dub and lip sync. This is the highest-risk screen, so layout and interaction are specified in more detail.

### Layout (desktop, >= 1024)
```
┌ top bar + stepper ─────────────────────────────────────────────┐
│ language tabs | missed speech | translate empty | N of M | Dub │  <- toolbar
├───────────────┬────────────────────────────────────────────────┤
│ video (sticky)│ line cards (scrolls)                            │
│ selected-line │  ┌ #1 ─ S1 ─ 00:01.2–00:04.0 ─ chip ────────┐  │
│ tools         │  │ source (muted)                            │  │
│               │  │ translation (editable)                    │  │
│               │  │ Original · Dubbed · Try another · Split … │  │
│               │  └───────────────────────────────────────────┘  │
├───────────────┴────────────────────────────────────────────────┤
│ timeline (docked, collapsible, resizable)                       │
└────────────────────────────────────────────────────────────────┘
```
Left column 400, right fluid. Video and the selected line's tools stay in view while the list scrolls; the timeline docks to the bottom (default 168 px, collapsible to a 40 px strip, drag to resize). The old problem of everything crammed in one viewport is solved by giving each its own zone and by collapsing instead of clipping.

### Toolbar
| Control | Notes |
|---|---|
| **Language tabs** | A real tablist; each tab shows progress ("Hindi 12/14"); tabs for languages without a script offer "Create script" |
| Missed speech | Chip "2 missed" scrolls to / filters the placeholders below |
| Translate empty lines / Translate again | Secondary buttons; "Translate again" asks first if edited lines would be overwritten |
| Select all | Checkbox with indeterminate state |
| Count | "4 of 6 lines will be dubbed" (live region) |
| Save | Edits autosave, with state "Saved" / "Saving..." / "Couldn't save, retry". The existing **Save edits** action is kept as an explicit "Save now" button so nothing is lost from today's behaviour |
| **Dub and lip sync** | Primary. Disabled with a reason when 0 lines selected or models missing |

### Line card (the core component)
| Part | Spec |
|---|---|
| Select | Checkbox "Include in dub", left; disabled for empty lines |
| Header | Index, speaker badge (S1..S6 colour + number), time range in mono (start and end editable as fields, also on the timeline), status chip |
| Source | Muted, small, read-only (original language) |
| Translation | Textarea, `script` type (Indic sizes), auto-grow; edits autosave; character/time hint "3.1 s available" |
| Status | Chip plus a one-sentence fix: "A little long. Shorten the text." Never colour alone |
| Actions | **Original**, **Dubbed**, **Try another take** (attached to this line, fixes the detached-controls problem), **Split at cursor**, **Join with next**, "..." menu (Line settings: speaker, pace; Delete line) |
Selected state: amber edge and tint, scrolls into view, mirrored on the timeline and in the video overlay (translation as subtitle). Preview plays just that line's window.

### Special rows
| Row | Behaviour |
|---|---|
| **Missed speech** | Dashed placeholder card at its position: "Speech heard here (00:15.9 to 00:17.0), no line." **Add line** creates a line prefilled with the time window |
| **Empty line** | Card in "Empty" state: info chip, prompt "Translate or type the text", button **Translate this line** |
| Unselected | Muted text, excluded from the dub count; stays editable |

### Timeline
- Waveform with line windows as blocks tinted by speaker; selected = amber outline; missed speech = striped regions; playhead in text colour; zoom slider and fit button.
- Drag block edges to retime; dragging never overlaps a neighbour (it stops with a tooltip "Next line starts here").
- **Keyboard model** (blocks are focusable `role="slider"`-style controls): Tab to a block; `[` / `]` choose start or end; Left/Right nudge 0.05 s, Shift+Left/Right 0.25 s; Enter to preview; Esc to stop. A live region announces new times ("Line 2 start 4.35 s").
- The same time fields on the card give a non-pointer alternative.

### Interaction rules
- One line is selected at a time; click a card, a block, or press `j`/`k` to move.
- Space plays or pauses the video; `p` previews the selected line.
- Autosave on edit (plus the explicit Save edits button) with undo (Cmd/Ctrl+Z) for text and timing in this session.
- **Dubbing in progress:** banner "Dubbing in progress. The script is read-only until it finishes." All edit controls disabled; playback still works (Stage 03).
- After the job: toast "Version 3 is ready. View result"; no forced redirect.

### Phones and tablets
Tablet: timeline collapsed by default, expandable as a bottom sheet. Phone: two views via a segmented control **Lines | Timeline**; line cards single column with preview as the one visible action (others in a sheet); timeline is view-and-seek, with a note "Edit timing on a larger screen" (Stage 03 assumption).

---

## 4. Result `/projects/[id]/result/[versionId]`
**Job:** judge the dub and take it away. **Primary:** Download video.

### Layout
Desktop: main (player, comparison, lines to check, sync report) + aside (downloads, versions). Phone: player, downloads, then the rest stacked.

### Blocks, in order
| # | Block | Content |
|---|---|---|
| 1 | **Header** | "Your dub is ready" with a check, language and version chips, "Dub again with changes" (secondary, goes to Script) |
| 2 | **Player** | Large video; below it a big **Original / Dubbed** segmented control (shortcuts `O`, `D`), keeps the current time when switched; optional **Compare versions** (pick two, A/B toggle) |
| 3 | **Downloads** (aside) | **Download video** (primary, with file type and size), secondary **Audio** and **Subtitles (SRT)** |
| 4 | **Versions** (aside) | Cards: version number, language, time, model chips, status. Selecting one loads it; "..." menu: Rename, Delete version (confirm). Language tabs above when several languages exist |
| 5 | **Lines to check** | Header "2 of 14 lines to check". Grouped by reason (Rushed, A little long, Clipped); each row: time, excerpt, reason chip, **Play**, **Edit** (deep link to that line on Script) |
| 6 | **Missed speech** | List for this version with **Add line** (deep link) |
| 7 | **Sync report** | Summary stat cards (Fit, Speed, Face coverage, Word match) in plain words, then an expandable table (onset, end error, speed, face, word match, fit status chips). Every metric header has a help popover |

### Behaviour and states
- Success moment: one calm check animation, no confetti.
- All good: the "Lines to check" block becomes a success line "All 14 lines fit".
- Version still rendering: player disabled, progress card; failed version shows what happened and Retry.
- Deleting the only version returns to Script; deleting the current one selects the previous.
- Download names are meaningful: `self-intro_hindi_v3.mp4`.
- Fit status mapping to chips is in Stage 04 (exact: Fits, borrowed: Borrowed time, short: Short, rushed: Rushed, manual: Manual, clipped: Clipped).

---

## Cross-cutting
**Keyboard summary:** `Space` play, `p` preview line, `j`/`k` next/previous line, `[` `]` timeline handle, `O`/`D` original/dubbed, `Cmd/Ctrl+Z` undo, `?` shows shortcuts.
**Accessibility:** one `h1` per screen; stepper is a `nav` with `aria-current="step"`; route changes move focus to the `h1`; all status uses icon + word; captions available on the player; line list is a list of labelled `article`s; timeline has the keyboard model above; reduced motion respected.
**Non-Latin text:** Devanagari at 20/32 in line cards; `lang` set per language; fonts per Stage 02.

## Parity check against the Stage 01 must-keep list
Rule for this stage: **nothing in the existing app is removed**; only presentation, grouping and defaults change. Items below are checked one by one against `stage-01-discovery/02-functionality-inventory.md`.
| Must keep | Where |
|---|---|
| Upload (drag-drop or Choose video; MP4, MOV, MKV, WebM, 2 GB), library grid, delete, open, retry import | Videos (Stage 06) |
| Rename project; source and target languages | Setup 1, header |
| Voice cloning + consent; per-speaker reference | Setup 2 |
| Model choice per stage (3 / 6 incl. Manual / 5 / 4 / 3 incl. none), details, plugin-supplied models (labelled "Plugin" in the Change list) | Setup 3 (Change, Show details) |
| Timing options | Setup 4 |
| Continue to script; Start script again | Setup footer, Setup 5 |
| Language switcher; line list; edit; select; select all | Script toolbar and cards |
| Warnings per line; add line; translate empty; missed speech | Line cards, special rows |
| Split/join; drag edges; per-line settings | Card actions, timeline, line menu |
| Preview Original/Dubbed/Another take | Line card, attached |
| Waveform, zoom, playhead, selected line | Timeline |
| Translate again; Dub and lip sync with count; Save edits | Script toolbar and action bar |
| Versions list, select, delete | Result 4 |
| Player and Original/Dubbed toggle | Result 2 |
| Downloads video, audio, SRT | Result 3 |
| Flagged lines with Play/Edit; missed speech; full sync report | Result 5-7 |
| Job bar, toasts, one model job, model download, local guard, routing | Shell, footer bar (Stage 03/04) |

## Open decisions
1. **Versions and languages:** I assumed one version belongs to one language (language chip on each, tabs on Result). Confirm against how renders work.
2. **Timing option fields** (speed-up limit, voice attempts, lip delay) come from the model docs; confirm the real list.
3. **Docked timeline** (collapsible, resizable) as the default instead of a separate tab on desktop.
4. **Autosave** on Script in addition to the kept Save edits button, with in-session undo. (Autosave is new; if you prefer today's manual-save only, drop it.)
5. **Compare versions** A/B in the player: include now or later?
6. Do you want the "Review before dubbing" summary popover on Dub and lip sync (shows recipe and lines), or start immediately?

## Verified, and not
- Verified: the mock renders in headless Chrome; behaviour matches the Stage 03 state machine and the Stage 01 inventory.
- Not verified: light theme, phones on real devices, screen readers, timeline keyboard behaviour (specified, not built), the real backend fields noted above. Sample lines and versions are made up.
