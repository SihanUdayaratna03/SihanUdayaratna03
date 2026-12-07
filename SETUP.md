# Profile setup

This repository is the special `SihanUdayaratna03/SihanUdayaratna03` profile repo:
its `README.md` is rendered on https://github.com/SihanUdayaratna03.

## Auto-generated graphics

| Workflow | Schedule (UTC) | Output |
| --- | --- | --- |
| `.github/workflows/snake.yml` | daily 00:00 | `assets/snake/github-snake.svg`, `assets/snake/github-snake-dark.svg` |
| `.github/workflows/profile-3d.yml` | daily 00:30 | `assets/3d-contrib/*.svg` (README uses `profile-night-rainbow.svg` and `profile-season-animate.svg`) |

Each workflow commits its own output back to `main` as `github-actions[bot]`
with `[skip ci]` in the message.

## Required repo setting

Actions need write access to push the generated SVGs:

```sh
gh api -X PUT repos/SihanUdayaratna03/SihanUdayaratna03/actions/permissions/workflow \
  -f default_workflow_permissions=write
```

(Equivalent UI: *Settings → Actions → General → Workflow permissions → Read and write*.)
Each workflow also declares `permissions: contents: write`.

## Running manually

```sh
gh workflow run snake.yml
gh workflow run profile-3d.yml
gh run list --limit 5
```

## Changing the 3D theme

`profile-3d-contrib` produces several variants into `assets/3d-contrib/`
(e.g. `profile-gitblock.svg`, `profile-night-view.svg`, `profile-green-animate.svg`).
Swap the filename in `README.md` to use another one.

## Troubleshooting

- **Broken image in README**: check the file actually exists at the path the README
  references: `gh api repos/SihanUdayaratna03/SihanUdayaratna03/contents/assets/3d-contrib --jq '.[].name'`.
- **Push rejected (403)** in a workflow: workflow permissions are still read-only (see above).
- **Stale image**: GitHub's image proxy caches for a while; a hard refresh usually fixes it.
