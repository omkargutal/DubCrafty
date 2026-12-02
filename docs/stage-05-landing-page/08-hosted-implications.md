# 8. What the move to a hosted service changes

You said the site will be deployed and run many open-source models in the cloud. That is a bigger change than the landing page, and it reverses decisions from Stage 01-03. Nothing here is built; this is the list of things to decide.

## Earlier decisions that no longer hold
| Where | Was | Now |
|---|---|---|
| Stage 01, out of scope | Accounts, cloud, payments | Accounts and cloud are likely in scope |
| Stage 01, NFR | Local-only security model, no login | Needs authentication, authorisation, per-user storage |
| Stage 01, differentiator | Fully local/private | Replaced by open models, control, honest reporting, clear data handling |
| Stage 03 sitemap | No auth, billing, or account pages | Needs sign in/up, account, usage; maybe billing |
| Stage 03 job model | One model job at a time on one machine | A queue across users and GPUs |
| Stage 03 mobile | Review-only assumption | Unchanged, but uploads over mobile networks need resumable upload |
| Landing page draft | Local, offline, Apple Silicon | Browser-based; rewritten in this stage |

These need a follow-up revision of Stage 01 requirements and Stage 03 IA (I have flagged this in PROJECT.md and not yet rewritten them).

## Decisions only you can make
1. **Access model**: sign-in required to dub? free tier? paid? This decides the CTA, the footer and the account pages. I show no pricing.
2. **Open-source stance**: code licence, and whether self-hosting is supported.
3. **Data policy**: retention period, training use, deletion, region. Drives page section B.
4. **Model licences for a hosted service**: see below. This can limit which models you may offer.
5. **Voice cloning policy**: consent record, misuse handling, takedowns; possibly limit cloning to verified accounts.
6. **Scope of launch**: which of the 39 languages and which models ship first.

## Licence risk (important)
Running a model as a public service is "commercial or hosted use" under many licences. In the current catalog:
| Model | Licence | Issue for a hosted service |
|---|---|---|
| Wav2Lip, Wav2Lip + GAN (default lip sync) | Research / non-commercial | Likely not allowed for a public or paid service |
| NLLB-200 | CC-BY-NC | Non-commercial; avoid in a commercial service |
| OmniVoice weights | CC-BY-NC | Same; it is the only built-in option for Marathi cloning |
| MuseTalk 1.5 | MIT, but its face parser was trained on non-commercial data | Needs a check |
| Demucs | MIT (repo archived) | Check |
| Whisper, Hy-MT2, M2M100, Chatterbox, Qwen3-TTS | MIT / Apache-2.0 | Generally fine; verify each |
Needs a real legal review, or replacing restricted models with permissive ones (LatentSync is Apache-2.0 code with OpenRAIL++ weights, and NVIDIA-only, so cloud GPUs suit it).

## Technical implications (for later stages, not the landing page)
- Several models run on **Apple's MLX** today. Cloud GPUs are NVIDIA/CUDA, so engines need CUDA equivalents (e.g. faster-whisper, PyTorch builds). The backend is reusable but not a drop-in.
- Needs: object storage for videos, a job queue and GPU workers (autoscaling, cold-start and cost control), progress via the existing job model, per-user limits, and abuse protection.
- Security: authentication, per-user isolation, signed upload/download URLs, malware and file-type checks, rate limiting; the old same-origin guard is not enough.
- Observability and cost tracking per job; clear failure and retry behaviour.
- The local plugin mechanism (runs commands on the machine) must **not** be exposed in the hosted product without sandboxing.

## Landing page effects (done in this stage)
Removed all local/offline/Apple-only claims; added a "your data" section; reframed positioning; replaced install commands with a CTA; marked unconfirmed statements "confirm".

## Suggested next step
After you answer the six decisions, I revise Stage 01 requirements and Stage 03 sitemap (accounts, queue, data) before more design depends on the old assumptions.
