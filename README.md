# DubCrafty

AI video dubbing with lip sync, built on open-source models and deployed as a web service. New product identity,
Next.js frontend, and a four-screen workflow (Projects, Setup, Script, Result).

```
DubCrafty/
├── frontend/   1st folder. Next.js app (UI only). Calls the backend over HTTP.
├── backend/    Separate service (Python API + dubbing pipeline). NOT Next.js API routes.
└── docs/       Design process, stage by stage. Start at docs/00-roadmap.md
```

Rules
- `frontend/` never contains server logic or model code; `backend/` never contains UI.
- The only contract between them is the HTTP API (documented in Stage 03).
- No code is written until Stages 01-05 are approved.

Status: **Stages 01-05 approved. Stage 06 delivered, awaiting approval. Product direction changed to a hosted cloud service (see docs/PROJECT.md).** Start at [docs/PROJECT.md](docs/PROJECT.md); stage plan in [docs/00-roadmap.md](docs/00-roadmap.md).
