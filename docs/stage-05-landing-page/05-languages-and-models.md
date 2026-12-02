# 5. Supported languages and models

## Job
Be the most honest part of the page: what works, with which model, under which licence.

## Languages
**H2:** Up to 39 languages, depending on the model you pick. (confirm for the hosted catalog)

Intro: "DubCrafty offers 39 languages. What you get depends on the model: speech recognition, translation and voice each have their own coverage."

**Chips (text, alphabetical):** Arabic, Bengali, Chinese, Czech, Danish, Dutch, English, Filipino, Finnish, French, German, Greek, Gujarati, Hebrew, Hindi, Indonesian, Italian,
Japanese, Kannada, Korean, Malay, Malayalam, Marathi, Norwegian, Persian, Polish, Portuguese, Punjabi, Russian, Spanish, Swahili, Swedish, Tamil, Telugu, Thai, Turkish, Ukrainian, Urdu, Vietnamese.
(Source `text/languages.py`: 39.)

**Voice cloning coverage**
| Voice model | Languages | Licence |
|---|---|---|
| Chatterbox Multilingual | 23, including Hindi | MIT |
| Qwen3-TTS | 10 (no Indian languages) | Apache-2.0 |
| OmniVoice | 600+, including Marathi | CC-BY-NC weights, non-commercial |

Footnote: "Quality varies by language. In the project's smoke tests (one short clip each) Hindi and German were clear and Marathi was understandable with some garbled words." Wording must not exceed the evidence.

## Models (current catalog; the hosted catalog is TBD)
| Stage | Models | Licence |
|---|---|---|
| Listen | Whisper large-v3 turbo, medium, small | MIT |
| Translate | Hy-MT2 1.8B, M2M100 | Apache-2.0, MIT |
| Translate (restricted) | NLLB-200 | CC-BY-NC, non-commercial |
| Voice | Chatterbox, Qwen3-TTS | MIT, Apache-2.0 |
| Voice (restricted) | OmniVoice | CC-BY-NC weights |
| Original audio | Replace, Duck, Demucs | n/a, MIT code |
| Lip sync (restricted) | Wav2Lip, Wav2Lip + GAN | Research / non-commercial |

Chips per model: licence, **"Allowed in a hosted service: yes / no / check"** (icon + word). Sizes are not shown (irrelevant to cloud users).

## Required honest callouts
1. **Licences matter for a service.** Some open models forbid commercial or hosted use. The hosted catalog only offers models whose licence allows it, or states the restriction. (This is a decision for you, see 08; the current default lip-sync model is non-commercial.)
2. **Models are added over time** and listed here with their licence; the page is generated from the backend catalog so it cannot drift.
3. **Want to add one?** Link to the Open source section.

## Layout
Languages: chip cloud, max 3 lines then "Show all". Models: stage tabs (desktop) / accordions (phones). Tables per Stage 04: real `<table>`, stack to cards under 640 px.
