# 6. Open source and your data

Two jobs now: show what is open, and say plainly what happens to people's files (new, because the service is hosted).

## A. Open-source information
| Item | Today | Needed before launch |
|---|---|---|
| Project licence | **No LICENSE file** in the repo | You choose (MIT, Apache-2.0, AGPL-3.0 ...) |
| Public repository | **No remote configured** | GitHub URL |
| Contribution process | None | CONTRIBUTING.md, issue templates |
| Model licences | Documented in MODELS.md | Linked, plus the hosted allow-list |

Until licence and repo exist the page says "Built on open-source models" and must **not** say "open source".
If you want a strong open-source story for a hosted product, consider AGPL (stops others reselling it as closed SaaS) vs MIT/Apache (maximum adoption). A business decision; not legal advice.

**Copy (once chosen):** H2 "Open code, open models." Text: "DubCrafty's code is released under [LICENCE]. It uses open models, each with its own licence, listed above. Read the code, run your own copy, add a model."

**Self-hosting:** only mention if you intend to support it. The existing install is `./setup.sh` then `./run.sh` and targets Apple Silicon only, so a self-host section needs a cloud/GPU path first. Until decided, omit install commands from the landing page.

**Cards:** Source code (GitHub, TODO) · Model guide (MODELS.md) · Add your own model (plugins, TODO docs) · Contribute (TODO).

## B. Your data (new, needs your decisions)
H2: "What happens to your files". Four short statements, each **blocked until you confirm the policy**:
| Statement (proposed) | Decision needed |
|---|---|
| Your video, audio and scripts are used only to make your dub. | Confirm |
| We don't use your files to train models. | Confirm |
| Files are kept for [N days] / until you delete them, and you can delete any project at any time. | Retention period |
| Voice cloning requires confirming you have the speaker's permission; we keep a record of that confirmation. | Confirm and store consent |

Plus: where data is hosted (region), who the cloud provider is, encryption in transit and at rest (state only what is implemented), and a contact for deletion/abuse requests.
Link to a full Privacy Policy and Terms page (to be written; needs legal review, especially for voice cloning and for EU/India data laws).

## Layout
Left: open-source copy and cards. Right or below: "What happens to your files" card with the four statements and a "Read the privacy policy" link. Items marked "confirm" are visibly flagged in the preview.
