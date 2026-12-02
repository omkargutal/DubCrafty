# 5. Dropdowns and modals

## Dropdown family
| Component | Use | Pattern |
|---|---|---|
| **Select** | Pick one (source language, model) | Button + listbox (`role="combobox"` / `listbox`), typeahead |
| **Combobox** | Pick one from a long list with search (target languages) | Input + filtered listbox; multi-select shows chips |
| **Menu** | Actions (card "...": Open, Retry import, Delete) | `role="menu"`, items are actions not values |
| **Popover** | Small explanatory content (model details, metric help) | Non-modal, anchored, Esc closes |
| **Tooltip** | Name of an icon-only control, disabled-reason hint | Shows on hover **and** focus, 500 ms delay, never holds essential info |

Shared: panel uses `overlay` fill, `border`, radius `md`, `shadow-2`, `z-dropdown`, max-height 320 with scroll, 4 px offset from trigger,
flips to stay in the viewport. Item height 40 (44 on touch), selected item shows a check **and** a tint. Open/close 120 ms fade (instant under reduced motion).
Keyboard: Arrow keys move, Home/End, Enter/Space selects, Esc closes and returns focus to the trigger, type-ahead by first letters.
Option rows carry two lines when helpful: plain name and a one-line purpose; technical IDs in mono (Stage 02 model picker).

On phones, Select, Combobox and Menu open as a **bottom sheet** (radius `xl` on top corners, drag handle, 44 px rows).

## Modal family
| Component | Use | Width |
|---|---|---|
| **Dialog** | Confirm and short decisions (delete video, start script again, discard edits) | 440 |
| **Form dialog** | Short input (rename, add a line) | 520 |
| **Drawer** (side panel) | Per-line settings, sync report details | 420 on desktop; full-height sheet on phones |

Anatomy: `overlay` fill, radius `lg`, padding 24, `shadow-2`, scrim behind (`z-modal`). Title `h3`, body `body`, footer with actions right-aligned (reversed order on mobile, primary on top).
Max one modal at a time; no stacking.

Behaviour (all required):
- Focus moves into the dialog on open (to the first field, or the least destructive button for confirms), is **trapped**, and returns to the trigger on close.
- Esc closes; scrim click closes only non-destructive dialogs; a close "x" is always present.
- Background is `inert` and scroll-locked; `role="dialog"` (`alertdialog` for destructive), `aria-labelledby` and `aria-describedby`.
- Enter/exit 200 ms (fade + 8 px rise); none under reduced motion.

## Destructive confirm pattern
Title states the act and the item: "Delete 'self-intro-english'?". Body states what is lost and that it cannot be undone.
Buttons: **Cancel** (default focus, secondary) and **Delete video** (`danger-solid`, verb + object, never "OK").
For the highest-impact act (Start script again) the user types nothing, but the dialog lists what will be removed (e.g. "2 scripts, 14 edited lines").

## Toast
`overlay` fill, left status icon, message, optional single action, close button; 6 s, pause on hover/focus, `role="status"` (errors use `role="alert"` and do not auto-dismiss).
Position bottom-left on desktop, bottom-centre above the tab bar on phones, above the job bar; max 3 stacked.
