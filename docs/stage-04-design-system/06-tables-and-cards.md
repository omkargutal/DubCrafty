# 6. Tables and cards

## Cards
Base: `surface` fill, `border`, radius `lg`, padding 20 (16 compact), `shadow-1` in light only. Interactive cards raise to `raised` on hover and show a focus ring;
the whole card is one link/button, with secondary actions in a "..." menu (not nested buttons).

| Card | Content | Notes |
|---|---|---|
| **Video card** | Thumbnail 16:9, name, duration, status chip, language chips, "..." menu | Fixes Stage 01 problems 4, 5. Delete only in the menu, with confirm |
| **Segment card** (script line) | Left edge in speaker colour, time range (mono), speaker badge S1, source (muted), translation (script type), status chip, per-line preview buttons | The core component; selected state = amber `selection` edge + tint |
| **Model card** | Plain name, one-line purpose, size, licence, commercial-use chip, mono technical name, Download / Downloaded | Selected = brand border, check |
| **Version card** | Version number, date, model names, status, "Compare", "Delete" in menu | |
| **Stat card** | Label + value (mono) + plain explanation | Sync report metrics (problem 19) |
| **Consent block** | `warning-bg`, `warning` border, shield icon, checkbox | Distinct on purpose |
| **Empty state** | Muted mark, one sentence, one primary action | No illustrations |

Card states: default, hover, selected, focus, disabled, loading (skeleton, not spinner), error (danger edge + message).
Skeleton = `raised` blocks with a slow shimmer (off under reduced motion).

## Tables
Used in: sync report, model catalog (alternate view), missed-speech list. Tables are for **comparing values**; lists of editable things are cards.

| Part | Spec |
|---|---|
| Container | `surface`, `border`, radius `lg`, overflow hidden, scrolls horizontally inside its own region (`tabindex=0`, labelled) |
| Header | `caption` style, `text-muted`, `raised` fill, sticky, sortable columns have a button with arrow icon and `aria-sort` |
| Row | 48 high (40 compact), `border` bottom, hover `raised`; row is not clickable unless it has a clear action |
| Cell | Padding 12 x 16; text left, **numbers right-aligned in mono with tabular figures**; status cells = chip (icon + word) |
| Footer | Count and pagination only if > 50 rows |
| Selection | Leading checkbox column, select-all in header, count shown in a bar |

Semantics: real `<table>`, `<th scope>`, caption. Never use div grids for tabular data.

### Sync report table (example)
| Line | Onset | End error | Speed | Face | Words | Fit |
|---|---|---|---|---|---|---|
| 1 | +0.03 s | -0.12 s | 1.02x | 94% | 0.97 | chip "Fits" |
Every metric header has a help popover with the plain-language meaning.

## Mobile
Tables collapse to **stacked cards** below 640 px (label/value pairs), not horizontal scroll, except the timeline.
Segment cards go single column; the per-line actions become one "Preview" button opening a sheet.

## Lists
Ordered, simple repeated rows (missed speech, flagged lines) use a list of rows with 56 px height, status chip at left, action at right.
