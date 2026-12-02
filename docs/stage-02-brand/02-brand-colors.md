# 2. Brand colours

Principle: **dark-first studio, one confident accent.** Video tools live in dim rooms (Stage 01 pattern 6);
colour is reserved for action and status so the user's own video is always the most colourful thing on screen.
Green is kept from the original prototype as a bridge, but brighter and paired with a proper neutral scale.

## Core
| Role | Name | Dark theme | Light theme |
|---|---|---|---|
| Brand / primary action | **Signal Green** | `#2DD4A3` | `#0B7A5C` |
| Text on primary | | `#04140E` | `#FFFFFF` |
| Page background | **Ink** / **Paper** | `#0B0E13` | `#F7F8FA` |
| Card surface | | `#121720` | `#FFFFFF` |
| Raised surface (menus, hover) | | `#1A212D` | `#EEF1F5` |
| Hairline border | | `#263041` | `#DDE2EA` |
| Input / control border | | `#5B6A82` | `#7A8699` |
| Text | | `#EEF2F7` | `#10151C` |
| Muted text | | `#9AA6B8` | `#566174` |

## Status (always colour + icon + word, never colour alone: fixes Stage 01 problem 12/23)
| Status | Meaning in app | Dark | Light | Icon |
|---|---|---|---|---|
| Success | Line fits exactly, dub done | `#2DD4A3` | `#0B7A5C` | check-circle |
| Attention | "A little long", borrowed time | **Craft Amber** `#F5A524` | `#8A5300` | alert-triangle |
| Error | Rushed / clipped / failed | `#FF7B84` | `#B42332` | x-octagon |
| Info | Models, downloads, tips | `#6EA8FF` | `#1F5FD1` | info |
| Working | Job running | Signal Green + animated bars | same | waveform |

Craft Amber is the only secondary hue; it doubles as the "craft" highlight (selected line, playhead).

## Contrast (measured, WCAG 2.2 AA)
| Pair | Ratio | Need |
|---|---|---|
| Text on Ink | 17.2 | 4.5 |
| Muted on Ink / on surface | 7.8 / 7.3 | 4.5 |
| Button text on Signal Green (dark) | 9.9 | 4.5 |
| White on Deep Green (light button) | 5.3 | 4.5 |
| Deep Green text on Paper | 5.0 | 4.5 |
| Muted on Paper / white | 5.9 / 6.3 | 4.5 |
| Amber / Red / Blue text on dark surface | 8.8 / 7.2 / 7.5 | 4.5 |
| Amber / Red / Blue text on white (light variants) | 6.3 / 6.5 / 5.8 | 4.5 |
| Control border vs background (dark / light) | 3.3-3.5 / 3.5-3.7 | 3.0 |

Hairline borders are decorative separators, not control edges, so they are exempt.

## Rules
- Green is for **the one primary action per view** and for brand moments; not for every link or icon.
- Speakers on the timeline need distinguishable colours: a 6-colour categorical set will be defined in Stage 04 and validated then.
- No gradients in UI chrome. One allowed brand gradient (green to teal, 10% opacity) behind the upload hero only.
- Theme follows the system by default with a manual toggle; tokens are CSS variables (Stage 04).
