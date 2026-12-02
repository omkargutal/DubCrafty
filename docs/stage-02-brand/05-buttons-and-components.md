# 5. Button and component styling

Personality: **calm, precise, slightly soft.** 10 px radius on controls, 14 px on cards, no heavy shadows
(depth comes from surface tone in dark mode, a soft 1-2 px shadow in light). Fixes Stage 01 problems 6, 8, 21, 24.

## Tokens used here
Radius `sm 6 / md 10 / lg 14 / pill 999`. Spacing 4-pt grid (4, 8, 12, 16, 24, 32, 48).
Control height: 32 (compact), **40 (default)**, 48 (touch / hero). Focus ring: 2 px Signal Green + 2 px offset, always visible
(`:focus-visible`), 3:1 against both themes. Motion: 120 ms ease-out for hover/press, 200 ms for panels; none if reduced motion.

## Buttons
| Variant | Look | Use | Rule |
|---|---|---|---|
| **Primary** | Signal Green fill, dark text (white on Deep Green in light), 600 weight | The single next step: "Continue to script", "Dub and lip sync", "Download video" | One per view |
| **Secondary** | Raised surface fill, control border, text colour | Supporting actions | |
| **Ghost** | No fill, text colour, tint on hover | Toolbar, tertiary, icon buttons | Never for destructive |
| **Danger** | Red outline, red text; fills red only in the confirm dialog | Delete video / version, start script again | Always confirm; says what is lost |
| **Link** | Underlined, only inside prose | Navigation text | **Never** used as a button (problem 24) |

States: hover (+6% tint), pressed (scale 0.98), focus ring, disabled (45% opacity **with** explanation text nearby, not silent),
loading (label stays, spinner bars replace icon, width fixed so layout does not jump).

## Core components
| Component | Style notes |
|---|---|
| **Stepper** (header) | 4 steps Videos, Setup, Script, Result: done = check, current = green ring, upcoming = muted; later steps disabled until reachable (problem 2) |
| **Input / select** | 40 px, control border 3:1, label above (never placeholder-as-label), custom listbox instead of native `<select>`, helper text under, error text with icon |
| **Card** | Surface fill, hairline border, 14 px radius; video card shows thumbnail, status chip, dubbed-language chips |
| **Chip** | Pill, 12 px caption; neutral (language), status (icon + word + colour), removable (target language) |
| **Segment card** (script line) | Source text muted above, editable translation 18 px below, speaker badge, timing in mono, status chip, per-line Original / Dubbed / Try another take attached inside the card (problem 13) |
| **Consent block** | Bordered amber-tinted panel with shield icon, plain-language promise, large checkbox; visually distinct from ordinary options (problem 8) |
| **Model picker** | Card choices showing plain name + one-line purpose; size, licence, commercial-use as chips; jargon name in small mono. "Details" is a real button (problem 7) |
| **Segmented toggle** | Original / Dubbed comparison: large, directly under the player, shortcut key shown (problem 18) |
| **Job bar** | Floating bottom card (not a full-width overlay): stage name, percent, estimate, animated bars, Cancel |
| **Toast** | Bottom-left, icon + message + optional action, 6 s, `role="status"`, pausable on hover |
| **Dialog** | Centered, 14 px radius, focus trapped, Esc closes, destructive confirm names the item |
| **Empty state** | Illustration-free: mark in muted tone + one sentence + primary action |
| **Timeline** | Waveform in neutral, line windows in Craft Amber when selected, playhead in text colour; keyboard-adjustable edges |

## Voice (microcopy)
Plain, warm, honest, first-person-plural avoided. "This line is a little long. Shorten the text." not "Error 4".
Say what happened and what to do next (FR5). Local promise repeated where relevant: "Stays on this computer."
