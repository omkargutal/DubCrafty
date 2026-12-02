# 3. How it works

## Job
Show the whole journey in four steps; it mirrors the app's Setup, Script, Result flow so the promise matches the product (Stage 03).

## Copy (h2: From video to dub in four steps)
| # | Title | Text | Visual |
|---|---|---|---|
| 1 | Add your video | Upload an MP4, MOV, MKV or WebM. It is prepared in the cloud for dubbing. (size limit: confirm for hosted version; the local app allows 2 GB) | Drop zone card |
| 2 | Choose languages | Pick the source and one or more target languages. Defaults work; models are optional. | Language chips |
| 3 | Review the script | DubCrafty transcribes and translates. Fix any line, adjust timing on the waveform, preview a line, then press Dub and lip sync. | Segment card + timeline |
| 4 | Compare and download | Switch between original and dubbed, check flagged lines, and download the video, audio or subtitles. | Original / Dubbed toggle |

Footnote: "Voice cloning is optional and requires confirming you have the speaker's permission."

## Under the hood (collapsible "What happens in each step")
Optional disclosure for the Tinkerer: transcribe (Whisper) → translate → synthesise a voice for each line → fit each line into its time window without colliding with the next
→ regenerate only the mouth frames inside dubbed lines → report each line (onset, end error, speed, face coverage, word match).
Source: README "How the sync works". Keep it factual and short.

## Layout
Desktop: 4 columns with numbered circles joined by a line (matches the Stage 03 stepper look). Phones: vertical list with the number on the left.
Each step has a small illustration built from Stage 04 components, not photos.

## Behaviour
No carousel, no animation required. Optional: steps highlight as they scroll into view (respecting reduced motion).
Below the steps: repeat the primary CTA "Get DubCrafty".

## Honest timing
Do not promise speed. Hosted jobs wait in a queue and run on shared GPUs; show real timings only after measuring them on the production set-up. Say "you can close the tab; we'll notify you" only if that is built.
