# 2. Typography scale

Families and reasoning are in Stage 02. This is the token set; values in [tokens.css](tokens.css).

| Token | Size / line | Weight | Family | Use |
|---|---|---|---|---|
| `display` | 48 / 52 | 700 | Display | Hero on Videos |
| `h1` | 32 / 38 | 600 | Display | Screen title (one per page) |
| `h2` | 22 / 28 | 600 | Display | Section title |
| `h3` | 18 / 24 | 600 | UI | Card title, dialog title |
| `body` | 16 / 24 | 400 | UI | Default |
| `sm` | 14 / 20 | 400 / 500 | UI | Dense lists, helper text, button labels |
| `caption` | 12 / 16 | 500, +0.02em | UI | Chips, table headers, labels |
| `mono` | 13 / 20 | 400 / 500 | Mono | Timecodes, model IDs, metrics |
| `script` | 18 / 28 | 400 | UI | Editable translation lines |
| `script-indic` | 20 / 32 | 400 | UI (Noto Devanagari) | Hindi, Marathi and similar scripts |

## Responsive
| Token | < 640 px | >= 640 px |
|---|---|---|
| display | 36 / 40 | 48 / 52 |
| h1 | 28 / 34 | 32 / 38 |
| Others | unchanged | |

Body stays 16 px on phones (no iOS focus zoom on inputs).

## Rules
- Sentence case. Never all caps except the 12 px caption style where it already reads as a label.
- Minimum text size is 12 px; nothing important at 12.
- `font-variant-numeric: tabular-nums` on mono and on any number in tables.
- Text may be resized to 200% without loss of content (WCAG 1.4.4); use `rem`, never `px`, for type.
- A language-specific `lang` attribute is set on script lines so the right font and hyphenation apply.
- Max prose width 70ch. No justified text. No text in images.
