> **Revision (Stage 11):** the Projects screen specified here becomes **My Projects** at `/projects`; `/` becomes a separate **Dashboard** (stats, activity, processing, quick actions). The Continue card and processing panel move to the Dashboard. See `stage-11-dashboard-docs-config/`.

# Stage 06: User Dashboard Design

| Deliverable | File |
|---|---|
| Scope, phases, data, principles | [00-overview-and-scope.md](00-overview-and-scope.md) |
| 1. Dashboard overview | [01-dashboard-overview.md](01-dashboard-overview.md) |
| 2. Create project | [02-create-project.md](02-create-project.md) |
| 3. Recent projects | [03-recent-projects.md](03-recent-projects.md) |
| 4. Processing status | [04-processing-status.md](04-processing-status.md) |
| 5. Search and filters | [05-search-and-filters.md](05-search-and-filters.md) |
| 6. User profile and settings | [06-profile-and-settings.md](06-profile-and-settings.md) |
| Visual mock of all states | [dashboard.html](dashboard.html) (open in a browser; state switcher at the top) |

## Decisions I need from you
1. **"Projects" vs "Videos"** as the name of the library (I used Projects).
2. **"Recent" = last edited.** The API may not store that timestamp; OK to add one small backend field?
3. **Summary numbers** (Projects, Dubbed, Lines to check): keep, or drop the row for a calmer page?
4. **Auto-open Setup** after a single import finishes (cancellable after 2 s): keep, or always require a click?
5. **Phase 1 account area** = Preferences, Data and privacy (light), About only; Profile, Notifications, Danger zone, Plan wait for deployment. OK?
6. **One file at a time** for now; multi-file queueing later.
7. Sign-in and sign-up screens are not in this brief. Design them before deployment?

## Verified, and not
- Verified: the mock renders in headless Chrome (dark theme); field names and states come from the Stage 03 state machine and the existing API routes.
- Not verified: light theme, real devices, screen readers; the "last edited" field exists; the exact job stage names the backend reports; sample projects and names in the mock are made up.
- Not designed: sign in/up, billing, team features, onboarding tour.
