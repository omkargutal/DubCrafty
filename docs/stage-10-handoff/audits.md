# Audits: UI consistency (A) and accessibility (B)

**Method.** Scripted checks over the actual files, not opinion: (1) token and CSS analysis of all 8 HTML mocks against `tokens.css`; (2) measured contrast of every semantic token pair in both themes; (3) first-party DOM analysis of the rendered pages (Chrome dump of the live DOM, so JS-generated markup is included) for names, labels, ids, landmarks and headings; (4) read-through of all spec documents for contradictions.
**Not done:** axe-core (blocked in this environment), screen readers, keyboard walkthroughs in a browser, 200% zoom, colour-blind simulation, real devices, light-theme visual review.

---

## A. UI consistency audit
### A1. Tokens and styling
| Check | Result |
|---|---|
| Colours outside `tokens.css` in Stage 04-09 mocks | **None** except `#FFF` for text on solid danger buttons (should be `--on-danger-solid`) and the speaker badge text (fixed this stage) |
| Brand board (Stage 02) | Predates tokens; declares its own variables with identical values. Treat as illustration |
| Radius scale (6/10/14/20/pill) | Mocks also use **8 px** (segmented-control inner buttons), **5 px** (speaker badge), and 3-4 px for tiny marks. **Decision for build:** add `--radius-xs: 4px`; segmented inner buttons use `radius-sm` (6) |
| Control heights 32/40/48; chip height 24; touch 40-44 | Consistent across mocks |
| Focus ring | Same 2 px + 2 px offset everywhere |
| Status chips | Same colour + icon + word system in every mock; fit-status mapping consistent |
| Type scale | Consistent; Devanagari sizing applied to script lines only (correct) |
| Inline styles | 0 to 104 per mock (highest: the Stage 09 app). **Mock-only.** Production uses component classes/variants |
| Duplicated CSS | Every mock re-declares button, chip, card, table. **Production: one component library** (single source) |

### A2. Spec vs mock deviations (mocks lose)
| Spec rule | Mock behaviour | Build must |
|---|---|---|
| Custom dropdowns, no native `<select>` (Stage 04) | Native `<select>` in Dashboard (4), Admin (5), Studio/App (1 each) | Use the Select/Combobox component |
| Lucide icons + 4 custom (Stage 02) | Hand-drawn SVG paths approximating Lucide | Import Lucide; draw `lip-sync`, `versions`, `waveform-spinner`, `speaker` |
| Skeleton not spinner (Stage 09) | Equaliser bars used for working state (correct) and skeletons for loading (correct) | As spec |
| Sentence case | Mostly followed; mock review bars are uppercase labels | Not product UI |

### A3. Cross-document consistency
| Issue | Resolution |
|---|---|
| Stage 03 docs still say **Videos**, `/settings`, no `/admin` or `/account` | Sitemap carries a revision note; **final routes are in stage-10 README** and PROJECT.md was corrected. Stage 03 text is otherwise unchanged |
| "Videos" (nav) vs "Projects" | Default **Projects** (input #1) |
| Stage 03 "Script read-only while dubbing" vs Stage 07/09 | Consistent |
| Stage 07 "no Save button" vs must-keep "Save edits" | **Resolved in Stage 07** (both kept) |
| Roadmap numbering changed twice | Final: 01-10 design stages, then implementation |
| Local-only statements in Stage 01-03 vs hosted direction | Valid for phase 1; flagged in PROJECT.md section 4b |

### A4. Fixed in this stage
1. `--border-control` (dark) `#5B6A82` → `#64738B`.
2. New `--on-speaker` token; speaker badges updated in components, studio and app mocks.
3. PROJECT.md route summary.

### A5. Remaining (for the build, not blocking)
Add `--radius-xs`; replace `#FFF` literals with `--on-danger-solid`; replace mock icons with Lucide; replace native selects; remove inline styles; extract shared CSS into components.

---

## B. Accessibility review (target: WCAG 2.2 AA)
### B1. Measured contrast (both themes, from `tokens.css`)
All text pairs pass 4.5:1 (lowest: success text on its tint, light theme, **4.68**). All control borders now pass 3:1 on `bg`, `surface` and `raised` (lowest **3.25** light, **3.36** dark). Speaker badges pass 4.5:1 in both themes after the fix. Placeholder text passes (4.97 light, 5.27 dark).
**Correction (found by the automated scan in M2):** this review measured brand green on the page background but not on its own translucent tint, where it is 4.35:1 in the light theme. Fixed with a new `--brand-text` token. Lesson: composite pairs (tint over surface) must be measured too.
Two pairs sit close to the limit and need care in the build: success-on-tint (light) and control border on raised (light, 3.25).

### B2. DOM checks (8 rendered pages)
| Check | Result |
|---|---|
| Buttons and links without an accessible name | **0** |
| Form controls without a label | **0** |
| Images without alt | **0** (no `<img>` without alt) |
| Duplicate ids | **0** |
| Positive tabindex, clickable divs | **0** |
| `html lang`, `<main>` | Present on product mocks (brand board, components and prototype harness lack `<main>`: not product screens) |
| Placeholder links (`href="#"`) | Present in mocks by design; **none allowed in the build** |
| Multiple `h1` in DOM | By design (one **visible** per screen; hidden screens). Build: exactly one `h1` per route |
| Heading skip | Dashboard h1→h3 (cards use `h3` under the page title): **use h2 for section titles, h3 for card titles** |
| `aria-labelledby` pointing to a missing id | Bottom sheet (id exists only when open). Build: render the title with the sheet |

### B3. WCAG 2.2 AA criteria review
| Criterion | Design status | Build action |
|---|---|---|
| 1.1.1 Non-text content | Icons paired with text; decorative `aria-hidden` | Alt for thumbnails = video name |
| 1.3.1 Info and relationships | Real tables, lists, labelled regions, tablist | Use semantic elements, not div grids |
| 1.4.1 Use of colour | Status = colour + shape icon + word; speakers = colour + number | Keep; test in greyscale |
| 1.4.3, 1.4.11 Contrast | Measured and fixed above | Lint tokens in CI |
| 1.4.4, 1.4.10 Resize and reflow | `rem` type; layouts reflow; wide tables scroll in their own region | Test 200% zoom and 320 px width |
| 1.4.12 Text spacing | Not tested | Test with spacing overrides |
| 2.1.1 Keyboard | Full model specified incl. timeline `[` `]` + arrows and time fields | Implement and script-test |
| 2.4.1 Bypass blocks | Skip link specified | Implement |
| 2.4.3, 2.4.7 Order, visible focus | Same ring everywhere | Verify focus order after dynamic changes |
| **2.4.11 Focus not obscured** | **Risk:** sticky action bar, tab bar and job card can cover a focused element | Add `scroll-padding-bottom` equal to bars; test tabbing to the last line card |
| **2.5.7 Dragging movements** | Timeline drag has keyboard and numeric alternatives | Keep the alternatives, not optional |
| 2.5.8 Target size (24 px min) | 40-48 px used | Verify on icon buttons |
| 3.2.3, 3.2.4 Consistency | Same action bar and stepper placement on every project screen | |
| 3.3.1, 3.3.3 Error identification and suggestion | Errors say what and what to do | |
| 3.3.7 Redundant entry | Defaults reused from preferences | |
| 3.3.8 Accessible authentication (phase 2) | **Sign-in not designed** | No cognitive tests; allow paste and password managers |
| 4.1.2 Name, role, value | Specified per component | Component tests assert roles |
| 4.1.3 Status messages | Toasts `role=status`/`alert`, polite job stage updates | Test with a screen reader |

### B4. Required checks in the build (gates)
Automated axe on every screen and state in both themes (Playwright) · keyboard-only run of the full journey · VoiceOver (Safari) and NVDA (Firefox) on Setup, Script, Result · 200% zoom and 320 px reflow · reduced-motion and forced-colours check · greyscale check of statuses · light and dark visual review of every screen.

### B5. Highest-risk accessibility items
1. **Timeline editing** (custom widget): needs the keyboard model, live announcements and numeric fields.
2. **Line list with many cards:** if virtualised, keep correct list semantics and focus retention.
3. **Sticky bars hiding focus** (2.4.11).
4. **Waveform and playback** need captions and transcript parity (the lines list is the transcript).
5. **Sign-in** (not designed yet).
