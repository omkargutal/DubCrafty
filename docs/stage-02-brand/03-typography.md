# 3. Typography

Requirement from Stage 01: readable **Hindi/Marathi (Devanagari)** and other non-Latin scripts, a real type scale
(problem 22), tight and calm like Linear/Vercel but with a little craft personality.

## Families
| Role | Font | Why |
|---|---|---|
| Display (logo, page titles, hero) | **Bricolage Grotesque** (600-700) | Characterful grotesque; gives the "crafted" feel without being playful |
| UI and body | **Inter** (variable, 400/500/600) | Excellent small-size legibility, tabular figures, broad Latin coverage |
| Timecodes, model IDs, sync metrics | **JetBrains Mono** (400/500) | Tabular alignment for onset/end-error numbers |
| Devanagari | **Noto Sans Devanagari** | Matches Inter's weight; sized up (see below) |
| Other scripts | Noto Sans family (Arabic, Tamil, CJK, etc.) via fallback | Dubbing targets are open-ended |

All are open-licence (OFL) and free via `next/font` (self-hosted, no runtime request to Google, in keeping with
the local/private promise). The brand board loads them from Google Fonts only for preview.

Stack: `"Inter", "Noto Sans Devanagari", "Noto Sans", system-ui, sans-serif`

## Scale (base 16 px; the old app used 14 px)
| Token | Size / line | Weight | Use |
|---|---|---|---|
| display | 48 / 52 | Bricolage 700 | Hero on Videos |
| h1 | 32 / 38 | Bricolage 600 | Screen title |
| h2 | 22 / 28 | Bricolage 600 | Section |
| h3 | 18 / 24 | Inter 600 | Card title |
| body | 16 / 24 | Inter 400 | Default |
| body-sm | 14 / 20 | Inter 400/500 | Dense lists, helper text |
| caption | 12 / 16 | Inter 500, +2% tracking | Chips, labels (never below 12) |
| mono | 13 / 20 | JetBrains Mono | Timecodes, metrics |

Mobile: display 36, h1 28; body stays 16 (also avoids iOS input zoom).

## Rules
- **Script lines (the editable translation text) use 18 px**, and Devanagari scripts get +2 px and line-height 1.6,
  because matras and conjuncts need vertical room. Text is the product.
- Sentence case everywhere ("Dub and lip sync", not "Dub And Lip Sync"). Plain language per Stage 01 strengths.
- Max line length 70 characters in prose; no justified text.
- Tabular numbers (`font-variant-numeric: tabular-nums`) on all timecodes and counts.
- Weight 700+ only in display; UI never goes above 600.
