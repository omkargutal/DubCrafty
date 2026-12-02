# 0. Landing page: purpose, structure and rules

## Premise change (decided by you, 2 Dec 2026)
DubCrafty will be **deployed as a website**, running **many open-source models in the cloud**. This replaces the Stage 01 assumption "local-only, nothing leaves the computer".
Consequences are tracked in [08-hosted-implications.md](08-hosted-implications.md) and in PROJECT.md. The landing page below is written for the hosted product.

Also: your Stage 05 brief (landing page) replaces the "Wireframes" row of my roadmap. I propose moving wireframes to Stage 06 and shifting later stages by one.

## Goal and audience
Convince a visitor in under a minute that DubCrafty is worth trying, then get them into the app. Visitors: Creator (speed, natural voice), Localiser (control), organisations (trust, consent, data handling), Tinkerer (models, licences, open code).

## Positioning (new)
Cloud dubbing tools exist. DubCrafty's difference is no longer "local", it is:
1. **Open models, named and licensed**: you see which model does each step and can choose.
2. **Control**: edit every line, drag timing on a waveform, compare versions.
3. **Honest quality reporting**: per-line sync report.
4. **Open code** (if you choose to open-source it; see decisions).
Privacy is still a message, but as **clear data handling** (what we store, how long, delete anytime), not "it never leaves your machine".

## What is true today vs. needs your confirmation
Product facts from the existing code and docs (2 Dec 2026); the cloud deployment does not exist yet.
| Claim | Status |
|---|---|
| Pipeline: speech-to-text, translation, voice with optional cloning, original-audio handling, lip sync | True (code) |
| 39 languages offered in the app; per-model coverage differs | True in the app. **Hosted model set will differ; confirm** |
| Edit every line, waveform timeline, preview a line | True |
| Versions of every run; per-line sync report | True |
| Exports: dubbed video, audio, SRT | True |
| Runs in the browser, any computer | **Planned**; needs the hosted build |
| Models named with licences | True for current catalog; **hosted catalog TBD** |
| Data handling (retention, no training on user videos, delete on request) | **Policy not decided; marked "confirm" in copy** |
| Pricing, free tier, limits, sign-up requirements | **Unknown; not shown** |

## What the page must NOT claim
- "Nothing leaves your computer", "100% local", "works offline", "no account": all false for a hosted service.
- User counts, testimonials, ratings, "trusted by", awards, benchmarks, "studio quality", turnaround times. None exist or are measured.
- "Free", prices, credits, limits, until decided.
- "Open source" until a licence and public repo exist.
- Any model as "commercially usable" unless its licence allows **running it as a service** (see [08](08-hosted-implications.md): several current models do not).
- Safety/security certifications (SOC 2, GDPR "compliant") that don't exist.

## Page structure (one scrolling page)
| # | Section | Job | File |
|---|---|---|---|
| nav | Top bar | Logo, anchors, GitHub, Start dubbing | [07](07-footer.md) |
| 1 | Hero | What it is, one CTA | [01](01-hero.md) |
| 2 | Product introduction | Why it exists, what's different | [02](02-product-introduction.md) |
| 3 | How it works | 4 steps mirroring the app | [03](03-how-it-works.md) |
| 4 | Features | 6 capabilities with proof | [04](04-features.md) |
| 5 | Languages and models | Transparency and licences | [05](05-languages-and-models.md) |
| 6 | Open source and your data | Code, extending, data handling | [06](06-open-source.md) |
| 7 | Footer | Links, legal, privacy | [07](07-footer.md) |

Preview: [landing.html](landing.html) (responsive, light/dark, Stage 04 tokens; items marked "confirm" need your decision).

## Conversion design
- One primary action: **Start dubbing** (to the app sign-in/sign-up, URL TODO). One secondary: **See how it works**. Repeated at hero, after features, in the footer, same label.
- Order follows doubt: what is it, what is different, how does it work, what can it do, which models and licences, what happens to my data.
- Honest limits are a feature: showing licences and data handling plainly is the trust play.

## Voice
Plain, calm, specific (Stage 02). Numbers over adjectives. No "revolutionary", "magic", "AI-powered".

## Design rules (Stage 02/04)
Dark default, light supported; tokens only; green only for the primary action and brand moments; waveform-bar motif; no stock photos, no purple AI gradients.
Max content width 1120; prose 64ch; mobile first; 44 px targets.

## Performance, SEO, accessibility, privacy
| Area | Requirement |
|---|---|
| Performance | Static, fast first paint; fonts self-hosted; hero mock is CSS/SVG; LCP < 2.5 s on a mid phone |
| SEO | One h1; title "DubCrafty: dub videos with open-source AI"; meta description <= 155 chars; Open Graph from the brand mark; JSON-LD `WebApplication` without ratings |
| Accessibility | WCAG 2.2 AA; skip link; landmarks; visible focus; reduced motion; text chips not images |
| Privacy of the website | Cookie-less, self-hosted analytics at most; stated in the footer. The *app* has its own data policy (06) |
| i18n | English first; strings externalised; Hindi/Marathi as a follow-up |

## Decisions to confirm
See [README.md](README.md#decisions-i-need-from-you).
