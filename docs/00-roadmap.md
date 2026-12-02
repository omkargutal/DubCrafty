# Roadmap

Each stage ends with a deliverable and an approval checkpoint. **No implementation until Stage 10 is approved.**

## Design stages
| # | Stage | Deliverable | Status |
|---|---|---|---|
| 01 | Product Discovery & UI Audit | Audit, functionality inventory, reference analysis, requirements, UI problems | Approved |
| 02 | Brand Identity & Design Direction | Logo, colours, type, icons, components, moodboard | Approved |
| 03 | Information Architecture | Sitemap, navigation, page hierarchy, user journeys, workflow navigation | Approved |
| 04 | Design System | Colour, type, spacing tokens; buttons, inputs, dropdowns, modals, tables, cards, status | Approved |
| 05 | Landing Page Design | Hero, introduction, how it works, features, languages and models, open source, footer | Approved |
| 06 | User Dashboard Design | Overview, create project, recent projects, processing status, search and filters, profile and settings | Approved |
| 07 | Video Dubbing Studio Design | Videos, Setup, Script, Result screens | Approved |
| 08 | Admin & Model Management Design | User management, model registry, model configuration, model licensing, processing jobs, system monitoring | Approved |
| 09 | Responsive & Interaction Design | Desktop, tablet, mobile layouts; loading, empty, error and success states; interactive prototypes | Approved |
| 10 | Design Validation & Development Handoff | Final screen review, UI consistency audit, accessibility review, component specs, design documentation, approved implementation checklist | Approved (to be updated after Stage 11) |
| 11 | Dashboard, My Projects, Documentation & Configuration | Process: requirements, references, wireframes, layout review, then hi-fi, interactions, responsive, approval | **In progress: wireframes done, awaiting layout review** |

## Implementation (after Stage 10 approval; not scheduled)
Scaffold (`frontend/` Next.js, API contract, folder structure), component library, screen implementation, QA and polish. Previously listed as Stages 08-10; moved behind the design stages.

## Delivery path
Build and test locally first, then deploy as a website running open-source models in the cloud. Local-only decisions in Stages 01-03 stay valid for phase 1; the hosted-service revision (accounts, queue, data policy) happens at deployment. See [stage-05-landing-page/08-hosted-implications.md](stage-05-landing-page/08-hosted-implications.md).

## Notes on the new stages
- **Stage 08** introduces admin roles, which only matter with accounts (phase 2). The **model registry, configuration, licensing and jobs** views are useful in phase 1 too (single local user as the admin). Stage 03 has no admin routes; Stage 08 will add them.
- **Stage 09** overlaps with Stage 07, which already specified responsive behaviour per screen. Stage 09 consolidates it, adds the missing state designs and builds the interactive prototypes.
- **Stage 10** is where the design is frozen. It will include a parity re-check against the Stage 01 must-keep list.

## Process (from Stage 11 onward)
Every design stage: 1 requirements, 2 reference study, 3 wireframes, 4 layout review, 5 high-fidelity UI, 6 interactions, 7 responsive testing, 8 approval. **No high-fidelity work before step 4 is approved. No implementation of a milestone before its design is approved; each build milestone needs approval before the next starts.**

## Priority order
Brand and design system, **Video Dubbing Studio (highest)**, user dashboard, landing page, admin and model management, responsive and final validation. The build follows this order.
