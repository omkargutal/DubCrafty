# 1. Existing application audit

## What it is
The existing app is a local, single-user web app that dubs a video into other languages with open
models (speech-to-text, translation, voice cloning TTS, optional lip sync). Runs on the
user's machine (tested Apple M4, 16 GB). Nothing leaves the computer.

## Architecture
| Layer | Tech | Notes |
|---|---|---|
| Frontend | Plain HTML + ES modules + 10 CSS files, no build step | ~1,200 lines JS in `pages/{videos,setup,script,result}/` plus `app/`, `lib/` |
| Backend | Python (FastAPI-style routers) | `api/` one file per screen; `pipeline/` 9 numbered steps; `engines/` model runners; `models/` catalog; `core/` jobs + project store |
| Transport | REST JSON + `/media/...` file serving; long work = background **job** polled for progress | 19 endpoints |
| Storage | Folder per project (`project.json`, video, takes, renders) | No database |
| Security | Local-only, no login | Must not be exposed |
| Tests | Unit tests for timing, wording, line builder, mix, speech spans, plus an e2e script | Backend only; no UI tests |

## Navigation model
Single page, tab bar: **Videos → Setup → Script → Result**, plus the project name at right.
Linear workflow but tabs allow jumping. Tabs Setup/Script/Result appear only once a video is open.

## Visual language today
Flat, white, hairline dividers, one green accent (`#0f6b52`), system font, 14px base, near-black
primary buttons, no shadows, no dark mode, no imagery beyond the user's own video.

## Strengths worth keeping
- Clear four-step mental model that matches the pipeline.
- Honest, plain-language guidance ("Spoken too fast. Shorten the text.").
- Every run kept as a comparable **version**.
- Waveform timeline with editable line windows is a genuinely strong core interaction.
- Backend is well organised and documented; it can be reused as is.

## Weaknesses (summary; detail in 05)
Looks like a prototype/admin tool rather than a product; no brand; no visual hierarchy
between primary and secondary work; dense native form controls; mobile treated as shrunk
desktop; progress/empty/error states under-designed; no accessibility pass evidenced.
