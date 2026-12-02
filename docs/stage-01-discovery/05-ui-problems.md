# 5. Problems with the current UI

Severity: **H** blocks comprehension or use, **M** hurts quality, **L** polish.
Evidence = screenshots of the existing app, one folder per page and device.

| # | Screen | Problem | Sev |
|---|---|---|---|
| 1 | All | No brand: wordmark only, no logo in header, no personality; reads as a dev prototype | H |
| 2 | All | Tabs imply free navigation, but the flow is linear; no sense of progress or what is complete | H |
| 3 | Videos | Landing page is a dashed box plus a grid; no value proposition, no examples, no empty-state guidance | M |
| 4 | Videos | Duplicate-looking cards ("self intro english video" x2) with only a plain underlined "Delete" and no confirmation visible; destructive action too easy and too quiet | H |
| 5 | Videos | Cards lack status (processing, dubbed languages, last result); version count is the only signal | M |
| 6 | Setup | Native `<select>` controls everywhere; 15+ fields look identical, no hierarchy between must-set and optional | H |
| 7 | Setup | Model jargon ("Hy-MT2 1.8B (8-bit)", "Chatterbox Multilingual") shown with no plain explanation; "Show details" is a faint link | H |
| 8 | Setup | Consent checkbox styled like any option; a legal/ethical commitment deserves stronger treatment | M |
| 9 | Setup | Large empty space under the video; two-column layout is unbalanced | L |
| 10 | Setup | "Timing options" disclosure at the bottom after the primary CTA; "Start script again" sits as a quiet link beside a destructive reset | M |
| 11 | Script | Core work area is crammed: player, line list and timeline compete in one viewport; the timeline is clipped at the screen edge | H |
| 12 | Script | Line rows are text with tiny hairlines; selection, speaker, timing and warnings have no visual system; warnings are amber text only (colour-only signal) | H |
| 13 | Script | Controls "Original / Dubbed / Try another voice take" are generic buttons detached from the line they affect | M |
| 14 | Script | Target-language switcher looks like a single button; unclear it is a tab group when several languages exist | M |
| 15 | Script | Mobile: timeline docks over content at the bottom and eats ~25% of the screen; line editing is hard | H |
| 16 | Result | Wasted right-hand column; version list is one card plus a faint "Delete this version" link | M |
| 17 | Result | Success is not celebrated; "Download video" competes with plain text. The "3 of 6 lines to check" list is a wall of repeated sentences | M |
| 18 | Result | Dubbed/Original toggle is small and beneath the player; comparison is the key value but is not prominent | H |
| 19 | Result | "Full sync report" is a raw disclosure; metrics (onset, end error) lack explanation or visuals | M |
| 20 | Global | Job bar is a fixed strip with a plain meter; no stage names, no ETA, and it overlays content (body gets 72px padding) | M |
| 21 | Global | Light theme only; hard black buttons; no dark mode for a video tool | L |
| 22 | Global | Typography: 14px system font, no scale; non-Latin text sizes unverified | M |
| 23 | Global | Accessibility: no evidence of skip link, focus order checks, ARIA for the timeline, or reduced-motion handling; colour-only warnings | H |
| 24 | Global | Inconsistent interaction affordance: underlined links used as buttons ("Delete", "Edit", "Play", "Translate again") | M |
| 25 | Global | Loading, validation, error and confirmation states were never captured (not exercised in inspection), so they likely are minimal | M |

## Themes to carry into Stage 02-05
1. Give it an identity (1, 21, 22).
2. Show the journey (2, 3, 20).
3. Establish hierarchy: primary vs advanced (6, 7, 10).
4. Make Script a proper workspace (11-15).
5. Make Result about comparison and delivery (16-19).
6. Accessibility and states as first-class (23-25).
