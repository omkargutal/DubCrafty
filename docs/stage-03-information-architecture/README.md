# Stage 03: Information Architecture

| Deliverable | File |
|---|---|
| 1. Application sitemap | [01-sitemap.md](01-sitemap.md) |
| 2. Navigation structure | [02-navigation-structure.md](02-navigation-structure.md) |
| 3. Page hierarchy | [03-page-hierarchy.md](03-page-hierarchy.md) |
| 4. User journeys | [04-user-journeys.md](04-user-journeys.md) |
| 5. Workflow navigation | [05-workflow-navigation.md](05-workflow-navigation.md) |

Inputs: Stage 01 inventory (02) and requirements (04), Stage 02 components, and the existing API routes
(`/api/projects`, `/segments`, `/transcribe`, `/translate`, `/render`, `/jobs`, `/catalog`, `/models/.../download`).

## Decisions to confirm
1. **Inside a project the stepper is Setup, Script, Result.** "Videos" is the library and the way out.
2. **New Models page** (and a small Settings page).
3. **Script is read-only while a dub is running.**
4. **Phones: review, download, light text edits; timeline editing on desktop/tablet.** (Stage 01 open question 4.)
5. **Route structure** in 01-sitemap.md, including language and version in the URL.

## Not in this stage
Wireframes (Stage 05), the full API contract and folder structure (Stage 03 in the old roadmap, now see roadmap note),
visual design.

## Approval checkpoint
Confirm the five decisions above, plus whether the journey J1 meets your "simple for a first-time creator" bar.
