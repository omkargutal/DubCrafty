# 3. Page hierarchy

For each screen: its job, what is on it in priority order (**P1** visible always, **P2** visible on demand, **P3** hidden under Advanced), and the one primary action.
This is content priority, not layout. Layout is Stage 05.

## Videos `/`
**Job:** get a video in, or resume one. **Primary action:** Upload video.
| Pri | Content |
|---|---|
| P1 | Upload hero (drop zone, formats MP4/MOV/MKV/WebM, up to 2 GB, "Stays on this computer") |
| P1 | Library grid: thumbnail, name, duration, status chip, dubbed-language chips |
| P2 | Card menu: Open, Retry import (failed only), Delete (confirm) |
| P2 | Empty state when no videos: mark + one sentence + Upload |

## Setup `/projects/[id]/setup`
**Job:** say what to dub and in which languages. **Primary action:** Continue to script.
| Pri | Content |
|---|---|
| P1 | Video preview, project name (rename in place) |
| P1 | Source language, target languages (chips, add/remove) |
| P1 | "Use the speaker's own voice" with the **consent block**; per-speaker reference voice upload/remove (when on) |
| P2 | "Model recipe" summary: one line per stage in plain words, with "Change" |
| P3 | Advanced: model choice per stage (3 / 6 / 5 / 4 / 3), model details, timing options |
| Danger | "Start script again" separated from the primary action, in a danger zone with confirm |

## Script `/projects/[id]/script/[lang]`
**Job:** make every line right. **Primary action:** Dub and lip sync ("N of M lines").
| Pri | Content |
|---|---|
| P1 | Language tabs (a real tab group), video player |
| P1 | Segment cards: translation edit, source text, status chip, select for dubbing |
| P1 | Timeline with waveform, line windows, playhead, zoom |
| P2 | Per-line: preview Original / Dubbed / Try another take, speaker, pace, split / join |
| P2 | Missed speech: "no line here" list with Add line; Add line; Translate empty lines; Translate again |
| P2 | Select all / none, Save edits (auto-save status shown) |

## Result `/projects/[id]/result/[versionId]`
**Job:** judge the dub and take it away. **Primary action:** Download video.
| Pri | Content |
|---|---|
| P1 | Player with the large Original / Dubbed toggle directly below |
| P1 | Downloads: Video, Audio, Subtitles (SRT) |
| P1 | Version switcher (model names recorded per version) |
| P2 | Lines to check: grouped by reason, Play, Edit (deep link to the Script line) |
| P2 | Missed speech for this version |
| P3 | Full sync report: onset, end error, speed, face coverage, word-match score, fit status, with plain-language explanations |
| Danger | Delete this version (confirm) |

## Models `/models` (new)
**Job:** see and prepare what runs locally. **Primary action:** Download (per model).
| Pri | Content |
|---|---|
| P1 | Stages as sections; each model a card: plain name, purpose, size, downloaded or not |
| P2 | Chips: licence, commercial use, "downloads on first use"; technical name in mono |
| P2 | Plugin-supplied models labelled |

## Settings `/settings` (new)
Theme, privacy/local-only statement, about and licences. Nothing else.

## Hierarchy rule of thumb
One primary action per screen; anything touching models or timing is P3 by default (FR3); destructive actions are never next to the primary one.
