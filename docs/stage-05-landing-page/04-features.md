# 4. Features

## Job
Prove the claims with concrete capabilities, each tied to something in the product (Stage 01 must-keep list).

## Copy (h2: What you can do)
| # | Feature | Description | Proof in app |
|---|---|---|---|
| 1 | Choose your models | Pick the model for each step (listen, translate, voice, background audio, lip sync) and see its size and licence first. | Model choice per stage |
| 2 | Voice cloning with consent | Dub in the speaker's own voice. You must confirm permission before cloning, and can add a reference voice per speaker. | Consent step; per-speaker reference |
| 3 | Edit every line | Change the translation, split or join lines, add lines for missed speech, preview a single line. | Script screen |
| 4 | Waveform timeline | Drag a line's edges to set exactly when it starts and ends, with zoom and a playhead. | Timeline |
| 5 | Versions and sync report | Every run is kept. Compare models, and see onset, end error, speed, face coverage and word match for each line. | Versions; sync report |
| 6 | Lip sync | Mouth movement is regenerated only in the lines you dub. Optional. | Lip sync stage |

Exports line: "Download the dubbed video, the audio, or SRT subtitles."

## Layout
3x2 grid desktop, 2x3 tablet, single column phones. Icon 24 on `brand-tint`, `h3` title, `sm` text. Features 3 and 5 may get a mini visual (segment card, sync table from Stage 04) beneath the grid. Closing CTA: "Start dubbing".

## Rules
- Nothing unbuilt: no speaker detection, no YouTube import, no batch/API, no team features, no "dub in minutes".
- One to two sentences per feature; no superlatives.
- "Choose your models" is only true if the hosted catalog keeps model choice; confirm (see [08](08-hosted-implications.md)).
