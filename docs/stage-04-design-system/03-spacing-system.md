# 3. Spacing system

**4-pixel grid.** Every margin, padding and gap is a token (see `--space-*` in [tokens.css](tokens.css)).

| Token | px | Typical use |
|---|---|---|
| space-1 | 4 | Icon to label gap inside a chip |
| space-2 | 8 | Between related controls, button icon gap |
| space-3 | 12 | Input padding, chip groups |
| space-4 | 16 | **Default gutter**, card padding (compact), form field gap |
| space-5 | 20 | Card padding (default) |
| space-6 | 24 | Between cards, section inner gap |
| space-8 | 32 | Between sections on a page |
| space-10 | 40 | Large section break |
| space-12 | 48 | Page top padding |
| space-16 | 64 | Hero spacing |
| space-20 | 80 | Max rhythm |

## Sizes
| Token | Value | Note |
|---|---|---|
| control-sm / md / lg | 32 / 40 / 48 | md is default; lg for hero and touch |
| touch-min | 44 | Minimum hit area on touch, even if glyph is smaller |
| topbar-h | 56 | |
| content-max | 1280 | Workspace screens (Script uses full width) |
| prose-max | 70ch | Text blocks |

## Radius
`sm 6` (chips, small controls), `md 10` (buttons, inputs), `lg 14` (cards, dialogs), `xl 20` (hero, upload zone), `pill` (chips, toggles).

## Layout grid
| Width | Columns | Gutter | Margin |
|---|---|---|---|
| < 640 | 4 | 16 | 16 |
| 640-1023 | 8 | 24 | 24 |
| >= 1024 | 12 | 24 | 32, content max 1280 |

Breakpoints: `sm 640`, `md 1024`, `lg 1280`. Mobile-first; layouts never rely on horizontal scroll except the timeline and wide tables inside their own scroll region.

## Elevation
Dark mode: depth comes from surface tone (`bg` < `surface` < `raised`), no shadows. Light mode: `shadow-1` on cards, `shadow-2` on overlays.
Layers: sticky 10, dropdown 30, job bar 40, modal 50, toast 60.

## Rules
- Use gap and padding tokens; no one-off values. A needed odd value means a missing token.
- Related things are closer than unrelated things (at least one step apart).
- Touch targets are at least 44 px, with at least 8 px between adjacent targets.
