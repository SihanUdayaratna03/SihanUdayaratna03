# Profile setup

## The repo

GitHub renders a profile README only from a **public** repository whose name is
**exactly your username** (case-insensitive match, but keep it identical), with
`README.md` at its root on the default branch. For this profile:

```
SihanUdayaratna03/SihanUdayaratna03
```

Created with:

```sh
gh repo create SihanUdayaratna03 --public --description "Profile README"
```

## Palette

One quiet system, one accent. Depth comes from luminance, never from hue.

| Role | Dark theme | Light theme |
| --- | --- | --- |
| page (GitHub's own) | `#0D1117` | `#FFFFFF` |
| surface (cards, banner, platforms) | `#161B22` / `#22272E` | `#EAEEF2` |
| primary text | `#E6EDF3` | `#424A53` |
| muted text, labels | `#8B949E` | `#D0D7DE` (on shaded faces) |
| **accent: steel blue** | `#7C9CBF` | `#4B6B92` |

**Why steel blue.** It's a cool, low-chroma blue (about 30% saturation) that sits
right next to GitHub's own blue-greys, so it reads as part of the page rather than
something placed on top of it. It stays legible as a 1px rim on graphite without
needing glow, and it has a darker twin (`#4B6B92`) with the same hue for the light
theme. A warmer or more saturated accent would pull the eye away from the logos,
which are the content.

The accent appears only on rim lights (stack tiles, platforms, divider), stat-card
icons and rings, and the streak card's ring and label. GitHub doesn't let a README
style link hovers, so links use GitHub's own colour.

Where it lives: `stack.config.json` → `palette`, the `THEME` env in
`.github/workflows/readme-cards.yml`, `scripts/mute-cards.mjs`, and the query strings in `README.md`.

## The isometric stack

`assets/stack-dark.svg` and `assets/stack-light.svg` are **generated**: never edit them by hand.

```sh
node scripts/build-stack.mjs            # rebuild both SVGs (Node 18+, no npm install)
node scripts/build-stack.mjs --refresh  # also re-download logos into .cache/
```

### Add a technology

Add one line to the right layer in `stack.config.json`, then rebuild:

```json
{ "name": "Rust", "slug": "rust" }
```

- `slug`: the folder name on devicon (<https://devicon.dev>), e.g. `rust`, `nextjs`, `grafana`.
- `variant` (optional): which devicon file, default `original`
  (others: `plain`, `original-wordmark`, `line`, …; check the icon's folder).
- `recolor` (optional): `{ "dark": { "#000000": "#E6EDF3" } }` swaps logo colours that
  disappear on one theme's tiles (AWS uses this for its dark wordmark).

Layers are bottom-first; platforms widen automatically so the base is always widest.
After rebuilding, open both SVGs in a browser and check names don't collide.
Very long names may need a larger `gapX` in the `G` block of `scripts/build-stack.mjs`.
Commit `stack.config.json` and both SVGs together.

Tunables in `G`: `bob` (animation amplitude; set to `0` for a still image),
`saturation` (logo saturation, default `0.65`).

## Auto-updated stat cards

`.github/workflows/readme-cards.yml` runs daily at 03:00 UTC (and on demand). It renders
the stats and top-languages cards into `assets/cards/` with
[stats-organization/github-readme-stats-action](https://github.com/stats-organization/github-readme-stats-action),
then runs `scripts/mute-cards.mjs`, which pulls any off-palette colour (the
per-language bar colours) down to the same 65% saturation as the stack's logos.

```sh
gh workflow run readme-cards.yml
gh run list --workflow readme-cards.yml --limit 3
```

**Private contributions.** With the default `GITHUB_TOKEN` the cards count public data only,
so `count_private=true` has no effect yet. To include private repos, create a PAT with
`repo` + `read:user` and save it as the repo secret `CARDS_TOKEN`:

```sh
gh secret set CARDS_TOKEN
```

The workflow needs **Read and write** workflow permissions (already set):

```sh
gh api -X PUT repos/SihanUdayaratna03/SihanUdayaratna03/actions/permissions/workflow \
  -f default_workflow_permissions=write
```

## External services the README depends on

| Service | Used for | If it goes down |
| --- | --- | --- |
| `raw.githubusercontent.com` | every SVG in `assets/` (stack, divider, stat cards) | GitHub itself is down; nothing renders anyway |
| `capsule-render.vercel.app` | the name banner | broken image at the top; swap for a static SVG in `assets/` |
| `readme-typing-svg.demolab.com` | the typing line under the banner | that line goes blank or broken; its alt text still carries the lines |
| `streak-stats.demolab.com` | contribution streak card | that card breaks; stats and languages are unaffected (they're local) |
| `img.shields.io` | the three "Reach me" badges | badges break; the links still work because they wrap the images |
| `cdn.jsdelivr.net` (devicon) | **build time only**: logo downloads | adding a *new* logo fails; existing SVGs are self-contained and keep working, cached logos in `.cache/` still build offline |
| GitHub Actions + `stats-organization/github-readme-stats-action` | daily refresh of `assets/cards/` | cards stop updating but keep showing the last committed version |

Not used: `github-readme-stats.vercel.app`. Its public deployment returned
`503 DEPLOYMENT_PAUSED` in Dec 2026, which is why the cards are rendered by the workflow.

## GitHub's README sanitizer

GitHub strips `<script>`, `<style>`, `class`, `id` and `<iframe>` from README HTML.
All motion lives inside SVG files loaded as images (SMIL `<animateTransform>` in the stack),
which GitHub serves through its image proxy, unmodified. Light/dark switching uses
`<picture><source media="(prefers-color-scheme: dark)">`, which GitHub supports.
