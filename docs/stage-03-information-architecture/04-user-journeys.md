# 4. User journeys

Personas from Stage 01 (still marked "assumed" until you confirm them).

## J1. Creator, first dub (the happy path, FR2: at most 4 deliberate actions after upload)
| # | User does | System does | Screen |
|---|---|---|---|
| 0 | Opens app, drops a video | Imports, converts to constant frame rate, shows progress on the card | Videos |
| 1 | Opens the video (auto-opens when import ends) | Lands on Setup with sensible defaults, the source language guessed if possible | Setup |
| 2 | Picks target language, clicks **Continue to script** | Job: transcribe then translate; job bar shows stages | Setup, then Script |
| 3 | Skims lines, clicks **Dub and lip sync** | Job: synthesise, mix, lip sync | Script |
| 4 | Compares Original / Dubbed, clicks **Download video** | | Result |

Deliberate actions after upload: 2 (target language + Continue), 3, 4 = **3 plus choosing**, within the limit.
With voice cloning on there is one more (consent), also within 4.

## J2. Localiser, polishing to broadcast quality
Result shows "3 of 6 lines to check" → **Edit** on a line (deep link `?line=ID`) → fix the text, drag line edges on the timeline,
**Try another take** → Dub again (creates **version 2**, version 1 stays) → Result: compare versions → export video and SRT.

## J3. Privacy-bound organisation
Landing hero says "Stays on this computer" → consent block at voice cloning → Settings shows the local-only statement.
No account step. The journey's key moment is trust, so these three touchpoints are required copy.

## J4. Tinkerer, comparing models
Models page: download a second voice model → Setup > Advanced: choose it → dub → Result: two versions each tagged with model names →
sync report side by side. Version list is the comparison surface.

## J5. Returning user
Videos card shows status and dubbed languages → click resumes at the **furthest reachable step** (`/projects/[id]` redirect),
not always Setup.

## Failure and recovery journeys
| Situation | What the user sees | Way out |
|---|---|---|
| Import fails | Card with error chip and plain reason | **Retry import** or Delete |
| Unsupported or too big file | Inline message on the hero, before upload | Choose another file |
| Model not downloaded | Setup/Script prompt "Download 1.2 GB first" with progress | Download, or pick another model |
| Another model job is running | Button disabled with reason "Wait for transcription to finish" and a link to the job | Cancel job or wait |
| Job fails | Job bar turns error: what happened, what to do, Retry | Retry / change model |
| Browser closed during job | On return, job bar resumes from the backend job state | none needed |
| Backend not reachable | Full-page "Can't reach the DubCrafty engine" with how to start it | Retry |
| Unsaved line edits and leaving | Auto-save; if it fails, leave-guard dialog | Stay or discard |

## Emotional beats worth designing
Upload (confidence), waiting (reassurance via stage names + estimate), first listen (delight: Original/Dubbed one click),
download (celebrate success, Stage 01 problem 17).
