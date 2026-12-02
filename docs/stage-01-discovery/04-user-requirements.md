# 4. User requirements

## Personas (assumed; please confirm)
| Persona | Goal | Skill | Cares about |
|---|---|---|---|
| **Creator** (YouTuber, teacher) | Reach audiences in other languages | Low technical | Speed, natural voice, one-click path |
| **Localiser / editor** | Polish a dub to broadcast quality | Medium | Per-line control, timing, versions, export |
| **Privacy-bound org** (legal, health, internal comms) | Dub without uploading footage | Medium | Local processing, consent, no accounts |
| **Tinkerer** | Compare open models | High | Model choice, licences, reports |

## Functional requirements
- FR1 Keep every capability in 02 (parity).
- FR2 A first-time user can dub a clip using defaults in at most 4 deliberate actions after upload.
- FR3 Advanced settings (models, timing) stay available but hidden by default.
- FR4 Long jobs show stage, percent, time feel, and can be cancelled; the user can keep browsing.
- FR5 Errors say what happened and what to do next.
- FR6 Frontend (Next.js) and backend stay separate; only the HTTP API connects them.

## Experience requirements
- ER1 Product feels branded and trustworthy, not like an internal tool.
- ER2 Always know: where am I, what is done, what is next.
- ER3 Original-vs-dubbed comparison is effortless.
- ER4 Usable on tablet and phone (review/download at minimum); full editing on desktop.
- ER5 Light and dark themes.

## Non-functional requirements
- WCAG 2.2 AA (contrast, focus, keyboard timeline editing, captions).
- Works with non-Latin scripts (Hindi, Marathi, etc.) at readable sizes.
- UI stays responsive while models use the machine's memory (16 GB target).
- Local-only security model preserved (no login, bound to localhost).

## Out of scope for now
Accounts, cloud, payments, automatic speaker detection, YouTube import (current limits; revisit later).

## Open questions
1. Is DubCrafty still local-only, or will it ever be hosted?
2. Keep Python backend as is (recommended) or rewrite? You said separate from Next; I assume reuse.
3. Brand: any colours, logo or tone already in mind?
4. Mobile: review-only or full editing?
5. Target languages UI: keep the full language list or highlight a shortlist?
