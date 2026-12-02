# 7. Footer (and top navigation)

## Top navigation (sticky, 56 px)
Logo · How it works · Features · Languages and models · Open source · GitHub (TODO) · Sign in (TODO) · **Start dubbing** (primary, appears after hero) · theme toggle.
Phones: logo + menu button (sheet with the same links) + CTA stays visible.

## Footer
| Column | Links |
|---|---|
| Brand | Logo + "Video dubbing with lip sync, built on open-source models." |
| Product | How it works, Features, Languages and models, Start dubbing |
| Open source | GitHub (TODO), Model guide, Plugins guide (TODO), Contributing (TODO), Licence (TODO) |
| Trust | Privacy policy (TODO), Terms (TODO), Models and licences, Report abuse or misuse (TODO), Contact (TODO) |

Bottom bar: © 2026 DubCrafty · theme toggle · language selector (later).

## Required legal content (all TODO, need legal review)
- **Privacy policy** and **Terms of service**: for a hosted service handling users' videos and voices these are mandatory, not optional.
- **Acceptable use / voice-cloning policy**: consent requirement, no impersonation or deception, takedown route. A hosted voice-cloning service is a misuse risk, so this matters.
- **Third-party notices** for models and libraries (generated from the catalog).
- Trademarks: model and company names belong to their owners.
- Cookie notice only if cookies are used (avoid them on the marketing site).

## Statement not to ship
The earlier draft line "Runs on your computer. No tracking on this site." is removed: the first half is no longer true.
Use "This website does not use cookies or tracking." only if that is true at build time.

## Layout
`surface` band, 4 columns desktop, 2 tablet, stacked phones; links `sm`, headings `caption`; 44 px tap height; `footer` landmark.
