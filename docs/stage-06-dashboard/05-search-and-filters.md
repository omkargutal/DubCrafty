# 5. Search and filters

Single toolbar above the projects grid. Phase 1 filters in the browser (tens of projects); phase 2 moves to server-side with the same UI.

## Toolbar
| Control | Spec |
|---|---|
| **Search** | Text field with search icon, placeholder "Search projects" (plus a visible label for screen readers), `/` to focus, 200 ms debounce, clear button. Matches project name; P2 also matches language names and script text |
| **Status** | Segmented chips: All · In progress · Needs a look · Dubbed · Not started |
| **Language** | Select (multi on desktop): "Any language" or one or more dubbed target languages. Lists only languages present in the user's projects |
| **Sort** | Select: Recently edited (default), Date created, Name A-Z, Duration, Status |
| **View** | Grid / List toggle (icon buttons with labels) |
Result count line below: "12 projects" (live region). On phones the toolbar shows Search + a **Filters** button with a count badge ("Filters 2") opening a bottom sheet with Status, Language and Sort.

## Status filter definitions
| Filter | Includes |
|---|---|
| In progress | importing, dubbing, or a transcription job running |
| Needs a look | import_failed, a failed job, or a latest version with flagged lines |
| Dubbed | at least one finished version |
| Not started | ready or scripted with no finished version |
Definitions are shown in a tooltip on the chips; counts appear on chips ("Dubbed 8"). Zero-count chips are disabled with tooltip "None right now".

## Active filters
Shown as removable chips under the toolbar ("Status: Dubbed x", "Hindi x") with **Clear all**. Removing a chip announces "Filter removed, 14 projects".

## URL and persistence
`/?q=intro&status=dubbed&lang=hi&sort=name&view=list` so back/forward and refresh keep state and links are shareable (P2). Sort and view persist as preferences; search and filters do **not** persist between visits (avoids "where did my projects go").

## Empty results
Illustration-free: muted mark, "No projects match 'intro' in Dubbed", the active filters listed, **Clear filters** (primary in this state), and a secondary "New project". Never show an empty grid with no explanation.

## Performance and accessibility
Filtering never reloads the page; focus stays in the search field; results update in place with a polite live-region announcement; keyboard path is Tab through chips (arrow keys inside the segmented group); all controls meet 40 px (44 on touch) targets.

## Later (not now)
Saved views, tags/folders, bulk select and delete, date range filter. Listed so the design leaves room (a "Select" button in the toolbar is reserved).
