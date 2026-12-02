# 7. Status indicators

**Rule: never colour alone.** Every status = colour + distinct **shape icon** + **word**. Fixes Stage 01 problems 12 and 23.

## Status chip
Pill, 24 px high, `caption` type, 16 px icon, radius `pill`, `*-bg` tint, text in the status colour.

| Status | Icon | Word (examples) | Token | Where |
|---|---|---|---|---|
| Success | check-circle | Fits, Done, Downloaded | `--success` | Line fits, dub complete |
| Attention | alert-triangle | A little long, Borrowed time | `--warning` | Line needs a look |
| Error | x-octagon | Rushed, Clipped, Failed | `--danger` | Line failed or import failed |
| Info | info (circle) | 1.2 GB download, Plugin | `--info` | Neutral facts |
| Neutral | none or dot | English, Hindi, v2 | `--text-muted` | Language and version labels |
| Working | animated bars | Dubbing, Importing | `--brand` | In progress |
| Locked | lock | Locked | `--text-muted` | Stepper |

Fit status mapping (backend) to chip: exact = Success "Fits", borrowed = Attention "Borrowed time", short = Info "Short", rushed = Error "Rushed",
manual = Neutral "Manual", clipped = Error "Clipped".

## Other indicators
| Indicator | Spec |
|---|---|
| **Banner** (inline alert) | `*-bg` fill, status border-left 3 px, icon, title + one sentence + optional action; `role="status"` or `alert`; for page-level info like "Dubbing in progress" |
| **Progress bar** | 6 px track `raised`, fill `brand`, `role="progressbar"` with value; indeterminate = moving bars |
| **Job bar** | Floating card: bars animation, stage name, percent (mono), estimate, Cancel; error state swaps bars for x-octagon and shows Retry |
| **Stepper state** | done check / current ring / available number / locked lock (Stage 03) |
| **Spinner** | Equaliser bars (brand motif), 16 / 24 px; static bars under reduced motion |
| **Skeleton** | For loading content of known shape |
| **Badge count** | "3 to check", pill with number; announces as text, not colour |
| **Save state** | "Saved", "Saving...", "Couldn't save, retry"; caption in muted, error uses danger + icon |

## Motion
Bars animate at 1 s loop, 150 ms stagger; stop when `prefers-reduced-motion` is set (show a static mid-height shape).
Success moments (Result ready) use a single 320 ms check draw, not confetti.

## Announcements
Status changes are announced: job stage changes via `aria-live="polite"` (throttled to stage changes, not every percent), errors via `role="alert"`.

## Copy for statuses
Short, plain, action-leading: "A little long. Shorten the text." / "Rushed. Shorten or give it more time." / "Failed. Retry or choose another model."
