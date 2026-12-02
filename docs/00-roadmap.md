# Design roadmap: 10 stages

Each stage ends with a deliverable and an approval checkpoint. No coding before Stage 06.

| # | Stage | Deliverable | Status |
|---|---|---|---|
| 01 | Product Discovery & UI Audit | Audit, functionality inventory, reference analysis, requirements, UI problems | Approved |
| 02 | Brand Identity & Design Direction | Logo, colours, type, icons, components, moodboard | Approved |
| 03 | Information Architecture | Sitemap, navigation, page hierarchy, user journeys, workflow navigation | Approved |
| 04 | Design System | Colour, type, spacing tokens; buttons, inputs, dropdowns, modals, tables, cards, status | Approved |
| 05 | Landing Page Design | Hero, introduction, how it works, features, languages and models, open source, footer (hosted product) | Approved |
| 06 | User Dashboard Design | Overview, create project, recent projects, processing status, search and filters, profile and settings | **Done, awaiting approval** |
| 07 | Project Scaffold | `frontend/` (Next.js) + `backend/` moved over, tokens wired | proposed |
| 08 | Component Library | Built components, Storybook-style review page | proposed |
| 09 | Screen Implementation | Four screens rebuilt, parity checked against inventory | proposed |
| 10 | QA, Accessibility & Polish | Cross-device, a11y, performance, regression vs the original prototype | proposed |

Stages 02-10 are my recommendation; reorder freely at the Stage 01 checkpoint.

**Delivery path (2 Dec 2026):** build and test locally first, then deploy DubCrafty as a website running open-source models in the cloud. Local-only decisions in Stage 01-03 stay valid for phase 1; the hosted-service revision (accounts, queue, data policy) happens at deployment. See [stage-05-landing-page/08-hosted-implications.md](stage-05-landing-page/08-hosted-implications.md).

Note: wireframes (old Stage 05) are not in your Stage 05 brief; I propose Stage 06. The old Stage 03 items "folder structure" and "API contract" were not in your Stage 03 brief. I propose adding them to Stage 07 (scaffold), unless you want them earlier.

Wireframes of Setup, Script and Result have no stage yet; proposed as Stage 07, shifting scaffold and later stages by one.
