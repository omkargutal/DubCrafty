# 4. Iconography

## Base set: Lucide
Open-source (ISC), consistent, tree-shakeable in React (`lucide-react`), 1,500+ icons. We use it instead of
drawing everything, and customise only what is specific to dubbing.

| Spec | Value |
|---|---|
| Grid | 24 px, drawn at 20 px in UI, 16 px in dense lists, 24 px in nav/empty states |
| Stroke | 1.75 px, round caps and joins, `currentColor` |
| Style | Outline only. A filled variant appears only for the active state of a nav item |
| Touch target | Icon button is at least 40x40 px (44 on touch) regardless of glyph size |
| Labels | Icon-only buttons always get `aria-label` and a tooltip; status icons always sit next to text |

## Mapping to the product
| Concept | Icon | Notes |
|---|---|---|
| Videos / library | `film` | |
| Setup | `sliders-horizontal` | |
| Script | `captions` | |
| Result | `circle-check-big` | |
| Upload | `upload` | Hero uses a 48 px version |
| Languages | `languages` | |
| Voice / clone | `audio-lines` | |
| Lip sync | **custom** `lip-sync` | Lucide has none |
| Original vs dubbed | `ear` / `mic` pair, or A/B text chips | Text beats icon here; test in Stage 05 |
| Play / pause line | `play`, `pause` | |
| Try another take | `refresh-cw` | |
| Split / join line | `scissors`, `merge` | |
| Version | **custom** `versions` (stacked waveforms) | |
| Local / private | `shield-check` or `lock` | Used with the "stays on this computer" copy |
| Download | `download` | |
| Delete | `trash-2` | Always danger styled with confirmation |
| Models / info | `cpu`, `info` | |

## Custom icons to draw (Stage 04)
`lip-sync`, `versions`, `waveform-spinner` (the logo bars animating), `speaker-1..6` badges.
They must match the Lucide grid and stroke. The brand mark is **never** used as a generic icon.

## Status icon set (paired with colour and a word)
check-circle (ok), alert-triangle (check), x-octagon (rushed/failed), info (note), loader/waveform (working).
Different **shapes**, not only colours, so they are distinguishable for colour-blind users.
