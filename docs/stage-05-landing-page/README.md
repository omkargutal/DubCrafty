# Stage 05: Landing Page Design

Written for the **hosted** product (cloud, open-source models). See [08-hosted-implications.md](08-hosted-implications.md) for what this changes.

| Deliverable | File |
|---|---|
| Overview, claims policy, structure | [00-page-overview.md](00-page-overview.md) |
| 1. Hero section | [01-hero.md](01-hero.md) |
| 2. Product introduction | [02-product-introduction.md](02-product-introduction.md) |
| 3. How it works | [03-how-it-works.md](03-how-it-works.md) |
| 4. Features | [04-features.md](04-features.md) |
| 5. Supported languages and models | [05-languages-and-models.md](05-languages-and-models.md) |
| 6. Open-source information (and your data) | [06-open-source.md](06-open-source.md) |
| 7. Footer (and nav) | [07-footer.md](07-footer.md) |
| Impact of going hosted | [08-hosted-implications.md](08-hosted-implications.md) |
| Visual preview | [landing.html](landing.html) |

## Decisions I need from you
1. **Access model**: sign-in required? free tier or paid? (No pricing is shown anywhere.)
2. **Open-source licence and repo URL** (none exist today), and whether self-hosting is supported.
3. **Data policy**: retention, training use, deletion, hosting region.
4. **Model licences**: several current models (Wav2Lip, NLLB, OmniVoice) forbid commercial/hosted use. Replace them, or get permission?
5. **Voice-cloning policy**: consent record, misuse handling.
6. **Roadmap**: wireframes move to Stage 06, and I revise Stage 01 and 03 for the hosted model first. OK?
7. A real demo clip for the hero, if you have one.

## Verified, and not
- Verified: facts (39 languages, model licences, features) were read from the existing code and docs; the page was rendered in headless Chrome.
- Not verified: anything about the hosted service (it doesn't exist yet), legal wording, light theme, real devices.
- Statements marked "confirm" and `TODO` links are intentional placeholders.
