# 1. Colour tokens

Full values live in [tokens.css](tokens.css). Two layers: **primitives** (raw hues) and **semantic tokens** (what components use).
Components never reference a primitive or a hex value; they reference a semantic token, so theming is a token swap.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #F7F8FA | #0B0E13 | Page |
| `--surface` | #FFFFFF | #121720 | Cards, panels, inputs |
| `--raised` | #EEF1F5 | #1A212D | Hover, secondary button, menu item hover |
| `--overlay` | #FFFFFF | #1A212D | Dropdowns, modals, toasts |
| `--scrim` | 50% ink | 60% black | Behind modals |
| `--border` | #DDE2EA | #263041 | Decorative dividers and card edges |
| `--border-control` | #7A8699 | #64738B | Inputs and control edges (>= 3:1) |
| `--text` | #10151C | #EEF2F7 | Default text |
| `--text-muted` | #566174 | #9AA6B8 | Secondary text |
| `--text-placeholder` | #667085 | #7F8CA0 | Placeholder (never the only label) |
| `--text-disabled` | #8A94A6 | #667388 | Disabled only (exempt from contrast) |
| `--brand` / `--brand-hover` / `--on-brand` | #0B7A5C / #096349 / #FFF | #2DD4A3 / #52E0B8 / #04140E | Primary action, active states |
| `--success` `--warning` `--danger` `--info` | green / amber / red / blue | brighter variants | Status text and icons |
| `--*-bg` | pale tints | deep tints | Status banners and consent block |
| `--danger-solid` | #B42332 | #B42332 | Filled danger button in confirm dialogs |
| `--brand-text` | #096349 | #2DD4A3 | Text on `--brand-tint` (working chip, avatar). Added in M2: brand green on its own tint measured 4.35:1 in light, below 4.5:1 |
| `--focus-ring` | #0B7A5C | #2DD4A3 | `:focus-visible` outline |
| `--playhead`, `--selection` | ink, amber | white, amber | Timeline |
| `--speaker-1..6` | see below | see below | Speaker badges, timeline lanes |
| `--on-speaker` | #FFFFFF | #04140E | Text on a speaker-coloured badge (5.4 to 6.4 light, 7.8 to 12.1 dark) |

## Speaker palette (promised in Stage 02, now validated)
| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Dark | #6EA8FF | #B79CFF | #FF8FC7 | #FF9F6B | #E5D04F | #4FD1E8 |
| Contrast on #121720 | 7.5 | 7.9 | 8.6 | 8.9 | 11.5 | 9.9 |
| Light | #1F5FD1 | #6B3FD4 | #B8296F | #B04A0E | #7A6A00 | #0A6E85 |
| Contrast on white | 5.8 | 6.4 | 5.9 | 5.5 | 5.4 | 5.9 |

Hue spacing is wide, but hue alone is never the identifier: every speaker also gets a **number badge** ("S1") so colour-blind users can tell them apart.
Speaker colours are also used in the timeline lane and the line card's left edge.

## Verified pairs (measured; need 4.5:1 text, 3:1 UI)
| Pair | Ratio |
|---|---|
| Text / muted on bg or surface, both themes | 5.9 to 17.2 |
| `--on-brand` on `--brand`, dark / light | 9.9 / 5.3 |
| `--on-brand` on `--brand-hover`, dark / light | 11.4 / 7.3 |
| White on `--danger-solid` | 6.5 |
| Placeholder on surface, dark / light | 5.3 / 5.0 |
| Control border on surface, raised and bg | 3.3 to 4.0 (dark border raised from #5B6A82 to #64738B in Stage 10 after the audit measured 2.95:1 on raised surfaces) |
| Status text on matching surfaces | 5.8 to 8.9 |

## Rules
- Brand colour = the single primary action per view plus brand moments (Stage 02).
- Dark is the default; light is a full peer. System preference is followed until the user chooses.
- No gradients in UI chrome. Opacity-based tints use the `*-bg` tokens, not ad hoc alpha.
- Adding a colour means adding a semantic token and a contrast row here first.
