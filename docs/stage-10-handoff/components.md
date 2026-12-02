# Component specifications

One row per component to build. Values (sizes, colours, spacing, motion) come from `tokens.css`; behaviour from the stage specs named in **Source**. A component is **done** only when every listed state, the accessibility contract and the keyboard behaviour exist and are tested.
Conventions: all components take semantic tokens only; themes via `data-theme`; every interactive element shows the shared focus ring; sizes `sm 32 / md 40 / lg 48` (touch: 40+ below 1024); no hard-coded colours.

## Foundations
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **Icon** | `name`, `size 16/20/24`, `label?` | | Decorative by default (`aria-hidden`); pass `label` if it stands alone. Lucide + custom `lip-sync`, `versions`, `waveform-spinner`, `speaker` | S02, S04 |
| **Text** (Heading, Body, Caption, Mono, Script) | `variant`, `lang`, `as` | | One `h1` per route; `Script` variant sets size by script (Latin 18, Indic 20) and `lang` | S04 |
| **ThemeProvider** | `theme: system/light/dark` | | Sets `data-theme` before paint (no flash); honours `prefers-color-scheme` and `prefers-reduced-motion` | S04, S06 |

## Actions
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **Button** | `variant: primary/secondary/ghost/danger/danger-solid/link`, `size`, `icon`, `loading`, `fullWidth` | rest, hover, pressed, focus, disabled (`aria-disabled` + reason), loading | Native `<button>`; icon-only needs `aria-label`; disabled-with-reason points to the reason via `aria-describedby`; link variant only inside prose | S04 |
| **IconButton** | `label` (required), `size` | same | 40x40 minimum; tooltip on hover and focus | S04 |
| **SegmentedControl** | `options`, `value`, `size` | | `role=group` with pressed buttons (or radiogroup); arrow keys move; used for Original/Dubbed, Lines/Timeline, status filters | S04, S07 |
| **Switch** | `checked`, `label` | on, off, disabled | `role=switch`, label states the result ("Use the speaker's own voice") | S04 |

## Inputs
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **Field** (wrapper) | `label`, `help`, `error`, `required` | rest, focus, filled, error, disabled, read-only | Label above, `aria-describedby` for help and error, `aria-invalid`; validate on blur | S04 |
| **TextField / NumberField** | `type`, `unit?` | | Number field shows units; no placeholder-as-label | S04 |
| **ScriptLineEditor** | `value`, `lang`, `onChange` | rest, focus, edited, empty, disabled (read-only during dubbing) | Textarea with `aria-label="Translation, line N"`; auto-grow; Devanagari sizing; undo supported | S07 |
| **Select** | `options` (name, hint, mono id, chips), `value` | closed, open, disabled option with reason | `combobox` + `listbox`, typeahead, Esc returns focus; becomes a bottom sheet below 640 px | S04, S09 |
| **Combobox** (multi) | `options`, `selected`, `onAdd`, `onRemove` | | Chips removable by keyboard (`Backspace`/button); live count | S04, S07 |
| **Checkbox / Radio** | | indeterminate, disabled | 22 px box in a 44 px hit area; label clickable | S04 |
| **Slider** | `min,max,step,value` | | Value shown in mono; arrow keys step; labelled | S04, S07 |
| **FileDropZone** | `accept`, `maxSize`, `onFile` | idle, drag-over, uploading, error | Also a real "Choose a file" button; progress as `progressbar`; validation messages from Stage 06 | S06 |

## Overlays
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **Menu** | `items` (action, danger) | | `menu`/`menuitem`, arrows, Esc | S04 |
| **Popover** | `anchor` | | Non-modal; Esc closes; focus returns | S04 |
| **Tooltip** | `content` | | On hover **and** focus; never the only source of information | S04 |
| **Dialog** | `variant: confirm/form`, `destructive` | | `dialog`/`alertdialog`, focus trapped, returns to trigger, background inert; destructive: Cancel focused, danger button names verb + item | S04 |
| **Drawer** | `side`, `width` | | Dialog semantics; full-height sheet on phones | S04, S08 |
| **BottomSheet** | `title`, `items` | | Modal; title rendered with the sheet; first row focused; scrim tap and Esc close | S09 |
| **Toast / ToastRegion** | `message`, `action?`, `tone: success/error` | enter, paused (hover/focus), dismissed | Region `role=region`; success `role=status`, error `role=alert` and persistent; max 3; above bars on phones | S04, S09 |

## Feedback and status
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **StatusChip** | `status: success/attention/error/info/neutral/working/locked`, `label` | | Always icon + word + colour; fit-status mapping table in S04 | S04 |
| **Banner** | `tone`, `title`, `action?` | | `status` or `alert`; persistent until resolved | S04 |
| **ProgressBar** | `value?`, `label` | determinate, indeterminate | `progressbar` with name and value; milestone-throttled live region | S04 |
| **EqualiserSpinner** | `size` | animating, reduced-motion static | `aria-hidden`; parent carries the status text | S04 |
| **Skeleton** | `shape` | shimmering, static (reduced motion) | Container `role=status` with an accessible name; appears after 200 ms, held 400 ms | S09 |
| **EmptyState / ErrorState** | `title`, `text`, `actions`, `severity` | | Error uses `role=alert`; no illustration, brand mark only | S04, S09 |

## Data display and navigation
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **Card** | `interactive`, `selected` | rest, hover, selected, focus, loading, error | One link target per card; secondary actions in a menu, not nested buttons | S04 |
| **VideoCard** | `project` | status variants (importing, failed, needs setup, script ready, dubbing, dubbed) | Link name includes the next step ("Review script, Self intro"); menu has Rename, Delete | S06 |
| **ModelCard / ModelRow** | `model`, `mode: viewer/admin` | not installed, downloading, installed, error | Switch and default radio have labels naming the model | S08 |
| **VersionCard** | `version`, `current` | current, other, rendering, failed | `aria-current`; delete in menu | S07 |
| **StatCard** | `label`, `value`, `help` | | Number in mono, tabular figures | S06, S07 |
| **Table** | `columns`, `rows`, `sort`, `selectable` | loading, empty, sorted | Real `<table>`, `caption`, `th scope`, `aria-sort`; right-aligned tabular numbers; stacks to cards < 640 px | S04 |
| **Tabs** | `tabs` | | `tablist`/`tab`/`tabpanel`, arrow keys | S07, S08 |
| **Stepper** (top) / **TabBar** (phone) | `steps`, `current` | done, current, available, locked | `nav`, `aria-current="step"`; locked = `aria-disabled` with reason | S03, S09 |
| **Avatar, SpeakerBadge** | `name`/`n` | | Speaker badge = number + colour; text uses `--on-speaker` | S04 |
| **KeyValueList** | `items` | | `dl` semantics | S08 |

## Domain components (highest value, highest risk)
| Component | Key props | States | Accessibility contract | Source |
|---|---|---|---|---|
| **VideoPlayer** | `src`, `captions`, `subtitle` | idle, playing, buffering, error | Keyboard play/seek; captions available; time announced on seek | S07 |
| **CompareToggle** | `mode: original/dubbed` | | Keeps playback time on switch; keys `O` and `D` | S07 |
| **SegmentCard** (script line) | `line`, `selected`, `readOnly` | selected, unselected, empty, edited, saving, error, read-only | `article` named "Line N"; checkbox "Include line N"; status chip with fix sentence; actions attached | S07 |
| **MissedSpeechRow** | `span` | | Button "Add line at 00:15.9" | S07 |
| **Timeline** | `peaks`, `lines`, `missed`, `playhead`, `zoom` | docked/collapsed, sheet (tablet), view-only (phone), dragging, dubbing read-only | Blocks focusable; `[` `]` pick handle; arrows 0.05 s, Shift 0.25 s; live announcement of new times; cannot overlap neighbours | S07, S09 |
| **JobBar / ProcessingPanel** | `job` | queued (P2), running, failed, cancelled, complete | Stage changes polite; failures alert; Cancel confirms after 1 min | S06, S09 |
| **ConsentBlock** | `checked` | | Warning tint + shield + large checkbox; blocks Continue until checked | S07 |
| **RecipeRow** | `stage`, `model`, `details` | details shown/hidden | "Change" is a button; chips show size, licence, commercial use | S07 |
| **LanguagePicker / LanguageChips** | | | Greyed-out languages explain why | S07 |
| **SyncReport** | `rows` | | Summary cards + expandable table; help popover per metric | S07 |
| **LicenceSummary / LicenceChip** | `licence` | | Commercial and hosted-use as separate icon + word values; "not legal advice" text | S08 |
| **UploadProgressCard** | `file` | uploading, importing, failed | Progress + cancel | S06 |
| **UserMenu / AdminSubNav** | | | `nav` with `aria-current` | S06, S08 |

## Build order (dependencies)
1. Foundations, Button, IconButton, Field + inputs, StatusChip, Card, Banner, ProgressBar, Skeleton, EmptyState.
2. Overlays: Tooltip, Menu, Popover, Dialog, BottomSheet, Drawer, Toast.
3. Data display: Table, Tabs, Stepper/TabBar, SegmentedControl, VideoCard, StatCard.
4. Domain: VideoPlayer, CompareToggle, SegmentCard, JobBar, RecipeRow, ConsentBlock, then **Timeline last** (largest, own milestone).
Each component ships with: states story/page, unit test for roles and keyboard, axe check, light and dark snapshot.
