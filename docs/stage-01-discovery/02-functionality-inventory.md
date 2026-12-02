# 2. Existing functionality inventory (must-keep list)

Every item below must still work after the redesign. Redesign changes presentation, not capability.

## Videos
- Upload by drag-drop or "Choose video" (MP4, MOV, MKV, WebM, up to 2 GB); converted to constant frame rate
- Library grid: thumbnail, name, duration, version count
- Delete a video; open a video (goes to Setup)
- Retry a failed import

## Setup
- Rename project
- Source language; add/remove multiple target languages
- "Use the speaker's own voice" (voice cloning) + mandatory consent checkbox
- Per-speaker reference voice upload / remove
- Model choice per stage: speech-to-text (3), translation (6 incl. Manual), voice (5), original audio handling (4), lip sync (3 incl. none)
- "Show details": licence, size, commercial-use flag, download-on-first-use per model
- Timing options (pace limits and related)
- Continue to script (Transcribe & translate); "Start script again"

## Script
- Language switcher (one script per target language)
- Line list: edit translation, see source text, select/deselect lines for dubbing, select all
- Warnings per line ("A little long")
- Add line for missed speech; "Translate empty lines"; list of speech with no line (+ Add line)
- Split / join lines; drag line edges on timeline; per-line settings (speaker, pace)
- Preview one line (Original / Dubbed / Try another voice take)
- Waveform timeline with zoom slider, playhead, selected line
- Translate again
- Dub & lip sync (starts render job), "N of M lines" count
- Save edits

## Result
- Version list (model names recorded), select, delete
- Player; Dubbed / Original toggle
- Download video, Audio, Subtitles (SRT)
- Flagged lines list with reason, Play, Edit (jumps to Script line)
- Missed-speech list per version
- Full sync report (onset, end error, speed, face coverage, word-match score; fit status exact/borrowed/short/rushed/manual/clipped)

## Cross-cutting
- Background job bar: title, message, percent, Cancel; polling
- Toast notifications
- One model job at a time
- Model download with progress
- Plugin-supplied models
- Local-only access guard
- Routing between the four screens; project name in header
