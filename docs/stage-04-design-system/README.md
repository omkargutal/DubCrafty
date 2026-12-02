# Stage 04: Design System

| Deliverable | File |
|---|---|
| 1. Colour tokens | [01-color-tokens.md](01-color-tokens.md) |
| 2. Typography scale | [02-typography-scale.md](02-typography-scale.md) |
| 3. Spacing system | [03-spacing-system.md](03-spacing-system.md) |
| 4. Buttons and inputs | [04-buttons-and-inputs.md](04-buttons-and-inputs.md) |
| 5. Dropdowns and modals | [05-dropdowns-and-modals.md](05-dropdowns-and-modals.md) |
| 6. Tables and cards | [06-tables-and-cards.md](06-tables-and-cards.md) |
| 7. Status indicators | [07-status-indicators.md](07-status-indicators.md) |
| Token source of truth | [tokens.css](tokens.css) (light + dark, CSS variables) |
| Live reference of every component | [components.html](components.html), open in a browser, theme toggle included |

## How it works
Two token layers: primitives (raw hues) and **semantic tokens** (`--surface`, `--brand`, `--danger`...). Components use semantic tokens only, so light/dark
and future rebranding are token swaps. `components.html` is built purely from `tokens.css`, so it proves the tokens are enough to build the UI.
`tokens.css` is a spec artifact; it gets copied into `frontend/` at Stage 07.

## Decisions to confirm
1. **Dark is the default theme**; light is a full peer; follows system until the user picks.
2. **Six speaker colours** with number badges ("S1"), so colour is never the only identifier.
3. **Status = colour + shape icon + word**, with the backend's fit statuses mapped to chips (exact, borrowed, short, rushed, manual, clipped).
4. **Custom dropdowns** (no native selects); on phones they become bottom sheets.
5. **Tables only for comparing values** (sync report); editable lists are cards. Tables become stacked cards on phones.
6. **Destructive dialogs**: Cancel is focused by default; the danger button names the verb and item.

## Verified, and not verified
- Verified: every text/UI colour pair listed in 01 was measured against WCAG AA (script-based), and the page renders in the dark theme in headless Chrome.
- Not verified: light-theme rendering visually, real-device behaviour, screen-reader behaviour, and the Devanagari font fallback offline (Google Fonts are loaded for the preview only).
- The shipped component library (Stage 08) must re-test keyboard and focus behaviour; this stage specifies it.

## Approval checkpoint
Confirm the six decisions above. Then Stage 05 (wireframes) can use these components by name.
