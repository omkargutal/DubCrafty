# 4. Buttons and inputs

Behaviour and look. Stage 02 set the variants; this adds sizes, states and anatomy. Live examples in [components.html](components.html).

## Button
| Prop | Values |
|---|---|
| variant | `primary`, `secondary`, `ghost`, `danger` (outline), `danger-solid` (confirm dialog only), `link` (prose only) |
| size | `sm` 32, `md` 40 (default), `lg` 48 |
| icon | leading or trailing 16 px (20 in lg); icon-only needs `aria-label` + tooltip and is 40x40 minimum |
| loading | Spinner bars replace the icon, label stays, width fixed |
| fullWidth | On mobile for primary actions |

Anatomy: radius `md`, horizontal padding 16 (12 in sm), gap 8, label `sm` at weight 600.

| State | Primary | Secondary | Ghost |
|---|---|---|---|
| Rest | `brand` fill | `raised` fill + `border-control` | none |
| Hover | `brand-hover` | tone +1 | `raised` |
| Pressed | scale .98 | same | same |
| Focus-visible | 2 px `focus-ring`, 2 px offset | same | same |
| Disabled | 45% opacity, `aria-disabled`, **reason shown nearby** | same | same |
| Loading | spinner, not clickable | same | same |

Rules: one primary per view; destructive actions never primary; use `aria-disabled` + reason instead of silently dead buttons when the reason matters.

## Button group
Segmented toggle (Original / Dubbed) is a **radiogroup**-style control, `aria-pressed` or `role="radio"`, not two buttons.
Toolbar groups use gap 8; a group is not closer than 8 to the next.

## Inputs
All fields share: height 40 (48 on touch forms), radius `md`, `border-control`, `surface` fill, padding 12, text `body`.

| Control | Notes |
|---|---|
| Text input | Label above (never placeholder-as-label), optional helper text below, optional leading icon |
| Textarea (script line) | Auto-grow, `script` / `script-indic` type, min 2 lines |
| Number / slider | Slider for pace limits with value shown in mono; keyboard arrows step |
| Checkbox / radio | 22 px box with 44 px hit area, label clickable |
| Switch | For instant settings (Use speaker's voice); label states the result, not "On/Off" |
| File drop zone | `xl` radius dashed `border-control`; states: idle, drag-over (brand tint), uploading, error |
| Select | Custom listbox (see Dropdowns); never native `<select>` for visible UI |

States: rest, hover (border darkens), focus (2 px `focus-ring`), filled, disabled, read-only, **error** (danger border + icon + message, `aria-invalid`, message linked by `aria-describedby`), success is rare, use only after async validation.

## Validation
Validate on blur and on submit, not per keystroke. Error text says what to do ("Enter a name up to 80 characters"), never only "Invalid". An error summary at the top of long forms links to each field.

## Form layout
Single column; label 14 px weight 500 above; helper 12 px muted below; gap 16 between fields; group related fields in a section with an h3. Required fields are marked in text ("Required"), not by colour or asterisk alone. Advanced fields live in a collapsible section closed by default.
