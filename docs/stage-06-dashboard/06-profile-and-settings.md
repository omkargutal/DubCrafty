# 6. User profile and settings

Route `/account` (replaces Stage 03's `/settings`, which now redirects). Reached from the **avatar menu** in the top bar.
Live mock: [dashboard.html](dashboard.html) → "Account".

## Avatar menu
Button with avatar (initials) and name (hidden on phones). Menu: **Profile and settings** · Models · Theme (System / Light / Dark) · Help (TODO) · **Sign out** (P2).
Phase 1 (no sign-in): avatar shows the local user icon, menu has Settings, Models, Theme only, no Sign out.

## Page layout
Desktop: left sub-navigation (sticky) + content, max 720 wide. Phones: sections as a list that drills into each section page (back button returns).

| Section | Phase | Content |
|---|---|---|
| **Profile** | P2 | Avatar (upload or initials), display name, email (verified status), sign-in method, change password / linked provider |
| **Preferences** | P1 | Theme (System/Light/Dark), default source language, default target languages (chips), default "model recipe" (opens Models to choose), projects view default (grid/list), reduce motion override |
| **Data and privacy** | P1 light, P2 full | P1: "Stays on this computer" + where projects are stored (read-only path) + Delete all projects. P2: storage used, retention policy text, export my data, delete my data, voice consent records (list of speakers and dates) |
| **Notifications** | P2 | Email or browser notification when a job finishes or fails (opt-in) |
| **About** | P1 | App version, model catalog version, licences of models and libraries (links to Models), changelog, report a problem |
| **Danger zone** | P2 | Delete account (type account email to confirm, lists what is deleted) |
| **Plan and usage** | P2, **only if you decide to meter** | Not designed; no data exists |

## Forms
Stage 04 rules: labels above, helper text, errors with icon and message, validate on blur, a single **Save changes** button that is disabled until something changes and says "Saved" after (`role="status"`). Toggles apply instantly and say so ("Applied").
Unsaved-changes guard on leaving the page.

## Defaults feed Setup (why this matters)
Default languages and recipe pre-fill Setup for new projects, which shortens the creator path (FR2). Changing them never alters existing projects. Say so under the setting: "Applies to new projects."

## Security and consent notes (P2)
- Changing email or password re-asks for the current password or a fresh sign-in.
- Voice consent records are read-only history, with a link to the project; deleting a project removes its records only if policy allows (needs your data policy decision).
- Sessions list ("signed in on 2 devices", Sign out everywhere) is a later addition.

## Accessibility
Sub-nav is a `nav` with `aria-current`; each section is a labelled region with one `h2`; theme control is a radio group, not a toggle; avatar button has an accessible name "Account menu, Gaurav" (uses the display name).
