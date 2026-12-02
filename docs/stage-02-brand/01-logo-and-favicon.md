# 1. Logo and favicon direction

## Concept: "the D that speaks"
The mark is a capital **D** built from five audio-waveform bars. The straight left side is the
spoken source; the bars step down to the right like a rounded bowl. It says three things at once:
**Dub** (voice/audio), **Craft** (hand-built, precise bars), and **D** (initial), with no
clichés (no microphone, globe, or speech bubble).

Files: [logo-mark.svg](assets/logo-mark.svg) (dark bg), [logo-mark-light.svg](assets/logo-mark-light.svg),
[logo-horizontal.svg](assets/logo-horizontal.svg), [favicon.svg](assets/favicon.svg), [favicon-16.svg](assets/favicon-16.svg).
Preview all of it in [brand-board.html](brand-board.html).

## Lockups
| Lockup | Use |
|---|---|
| Mark only | App icon, favicon, loading spinner, header on mobile |
| Horizontal (mark + wordmark) | App header, docs, README |
| Wordmark only | Rare: footers, text-only contexts |

Wordmark: **Dub** in text colour + **Crafty** in brand green, Bricolage Grotesque Bold, tight tracking.
Always written `DubCrafty` (one word, capital D and C), never "Dub Crafty" or "DUBCRAFTY".

## Colour versions
| Version | Mark colour | Background |
|---|---|---|
| Primary | Signal Green `#2DD4A3` | Ink `#0B0E13` |
| On light | Deep Green `#0B7A5C` | White / Paper |
| Mono | Single colour, no green | Any (print, watermarks) |

## Rules
- Clear space: one bar width (7 units of 64) on every side, doubled for the horizontal lockup.
- Minimum size: mark 16 px, horizontal lockup 96 px wide.
- Do not rotate, outline, add shadows/gradients, change bar count, or recolour bars individually.
- Motion (later): bars animate as a gentle equaliser while a job runs; static otherwise;
  disabled under `prefers-reduced-motion`.

## Favicon and app icon
- Rounded tile (Ink) + green mark, scaled to 70% so it survives circular/squircle masks.
- **16 px optical version** uses only 3 fatter bars; the 5-bar mark turns to mush at 16 px.
- Ship set (Stage 07): `favicon.svg`, `favicon.ico` (16/32), `apple-touch-icon.png` (180),
  `icon-192.png`, `icon-512.png`, maskable 512, `theme-color` = `#0B0E13`.

## Status of these assets
Direction-level SVGs I drew, good enough to approve the idea. Before launch a designer should refine
optical spacing and **outline the wordmark text** (it is live text in the SVG, so it depends on the font loading).
