# Release Runbook

Operational checklist for the release manager. This file documents what to
do _during_ a release that goes beyond "tag the commit". Background and
design decisions live in ADR 0023 (`docs/adr/0023-multi-version-docs-site-from-source-archive-branches.md` at the repo root);
this file is the short, testable checklist.

---

## Docs site multi-version deployment

From v1 of the multi-version docs site (Epic
[FR-2729](https://lablup.atlassian.net/browse/FR-2729)) onward, every
`vMAJOR.MINOR.PATCH` release tag triggers three steps on the docs side. Run
them in order. The PDFs are produced automatically by CI — there is no
manual upload step.

### 1. `docs-archive-orphan-branch.yml` (now automatic on release)

> **Automated since FR-3246.** Publishing a non-prerelease GitHub Release
> auto-runs this workflow, deriving `minor_label` from the tag
> (`v26.5.0` → `26.5`) and snapshotting the tag onto `docs-archive/<minor>`.
> Docs fixes pushed to the `<minor>` release branch also refresh it
> automatically (FR-3242). The manual `workflow_dispatch` below is retained
> as a fallback / one-off backfill — you normally do **not** need to run it.

To run it manually (fallback), trigger via `workflow_dispatch` so the
released minor gets immortalized on its own orphan branch. The orphan-branch
design is specified in FR-2710 F6 — past minors are built ONCE with the
toolkit they shipped with and parked on `docs-archive/<minor>`.

Inputs:

- `source_ref` — the release tag, e.g. `v26.5.0`
- `minor_label` — the `MAJOR.MINOR` of that tag, e.g. `26.5`

Example invocation via `gh`:

```bash
gh workflow run docs-archive-orphan-branch.yml \
  -f source_ref=v26.5.0 \
  -f minor_label=26.5
```

Verify success: a new commit appears on `docs-archive/26.5` containing the
docs **source** tree (`src/` + `.archive-info.txt`), not built site files —
the current toolkit on `main` re-renders this source at Amplify build time.
If the workflow fails, fix the root cause before continuing — do **not**
edit the orphan branch by hand.

Workflow file: `.github/workflows/docs-archive-orphan-branch.yml`.

> **Live-site propagation (FR-3275).** Amplify builds only on pushes to
> `main`, and each build re-renders every archive branch. After refreshing
> an archive, the workflow's final step POSTs the Amplify incoming webhook
> (repo secret `AMPLIFY_DOCS_WEBHOOK_URL`) so the live `/<minor>/` pages
> re-render immediately — otherwise they stay stale until the next
> unrelated `main` merge. One-time setup: Amplify console → docs app →
> App settings → Build settings → **Incoming webhooks** → create a webhook
> for the branch Amplify builds (`main`), then store its URL as the
> `AMPLIFY_DOCS_WEBHOOK_URL` repository secret. When the secret is missing
> the step logs a warning and the workflow still succeeds.

### 2. Verify FR-2719's `build_docs` job in `package.yml` succeeded

The `build_docs` job in `.github/workflows/package.yml` runs automatically
on the release tag and uploads four PDFs as release assets:

- `Backend.AI_WebUI_User_Guide_v<version>_en.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_ko.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_ja.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_th.pdf`

Verify by opening the release page on GitHub and confirming all four PDFs
are attached. There is **no manual upload step** — if any PDF is missing,
investigate the `build_docs` job logs for that workflow run and rerun the
job once the underlying issue is fixed.

> **Note on the `v` prefix in PDF filenames.** The literal `v` in
> `Backend.AI_WebUI_User_Guide_v<version>_<lang>.pdf` does **not** come
> from the template literal in `docs-toolkit.config.yaml`. The template
> there is `Backend.AI_WebUI_User_Guide_{version}_{lang}.pdf` (no
> literal `v`); the `v` is injected by `getDocVersion()` in
> `backend.ai-docs-toolkit`, which substitutes `{version}` with
> `v<MAJOR.MINOR.PATCH>`. **Do not add a literal `v` to the template** —
> doing so produces double-`v` filenames
> (`Backend.AI_WebUI_User_Guide_vv26.5.0_en.pdf`). This was the regression
> reverted in PR #7061 (FR-2734); keep the template as-is.

Workflow file: `.github/workflows/package.yml` (job: `build_docs`).

#### Offline manual bundle

After the PDFs, the same job builds the manual for air-gapped sites
(`pnpm --filter backend.ai-webui-docs run build:bundle`) and attaches it as
`backend.ai-webui-docs-<version>.zip` (no `v` in `<version>`, like the WebUI
bundle). Confirm it is on the release page next to the PDFs. It holds this
release's manual only, under `<label>/<lang>/` (`<label>` is `MAJOR.MINOR`,
or `next` for a prerelease) plus a root `index.html` that opens it, and links
to no other version or to the public site.

The bundle step runs after the PDF upload, so a bundle failure leaves the
PDFs attached and fails the job; a PDF failure does not skip the bundle. Fix the cause and rerun the job; the
`webui-docs-bundle` workflow artifact keeps the zip of every run, dry runs
included.

### 3. Update `versions:` in `docs-toolkit.config.yaml` on `main`

> **Automated since FR-3246 (both cases).** On a stable release the
> `docs-version-pdftag-pr.yml` workflow auto-opens a PR against `main` that
> syncs the released minor into `versions:` — **just review and merge it**
> (merging triggers the Amplify rebuild):
>
> - **Brand-new minor** → the workflow ADDS an `archive-branch` entry
>   immediately below `next` (source `docs-archive/<minor>`, `pdfTag` set to
>   the release tag) and promotes it to `latest: true` **iff it is newer than
>   the current latest**. An older-minor backfill is added *without* moving
>   `latest:`.
> - **Existing minor** (a later patch on a listed line) → the workflow bumps
>   that entry's `pdfTag` only; `latest:` is untouched.
>
> The add/promote policy lives in `scripts/set-version-pdftag.mjs`
> (`syncVersionEntry`, covered by `pnpm run test:scripts`). The manual edit
> below is now only a **fallback** — e.g. reordering entries, retiring an old
> minor, or a promotion the semver rule wouldn't make. To re-run the
> automation for an already-published tag, dispatch the workflow manually:
> `gh workflow run docs-version-pdftag-pr.yml -f tag=v26.7.0`.

Manual fallback — open a small PR against `main` that edits
`packages/backend.ai-webui-docs/docs-toolkit.config.yaml`:

- Add a new entry under `versions:` for the new minor, with
  `pdfTag: "v<version>"` set to the **patch-level** release tag (e.g.
  `v26.5.0`, not `v26.5`).
- Move `latest: true` to the new entry so the new minor becomes the
  default `/latest/` route.

Each entry uses `label:` (the `MAJOR.MINOR` string) and a `source:` block
that points the renderer at where to read that version's docs from. For
archived minors that means `kind: archive-branch` plus the
`docs-archive/<MAJOR.MINOR>` ref produced in step 1. The `next` entry
(unreleased trunk) uses `kind: workspace` and is left alone during a
release.

Example diff (publishing 26.5):

```yaml
 versions:
   - label: "26.4"
     source:
       kind: archive-branch
       ref: docs-archive/26.4
-    latest: true
     pdfTag: "v26.4.3"
+  - label: "26.5"
+    source:
+      kind: archive-branch
+      ref: docs-archive/26.5
+    latest: true
+    pdfTag: "v26.5.0"
   - label: "next"
     source:
       kind: workspace
```

PR title format: `feat(FR-XXXX): publish 26.5 to docs site` (replace
`FR-XXXX` with the Jira ticket created for the release-publish task and
`26.5` with the actual minor).

### 4. Redirects: nothing to do on a release (release-invariant since FR-3247)

`packages/backend.ai-webui-docs/amplify-redirects.json` targets only the
version-agnostic `/latest/...` alias, which the docs build emits as part
of the site artifact and re-points to the `latest: true` minor on every
deploy. Flipping `latest: true` (step 3) therefore requires **no change
to the redirect rules and no Amplify console action** — the merged
config PR's Amplify build updates the alias automatically.

The rules need (re)application only when the rule **set** itself changes
in `amplify-redirects.json` (new/removed/edited rules — rare). In that
case, apply via the Amplify console ("App settings → Rewrites and
redirects" → "Open text editor", pasting the `customRules` array — not
the whole file) or via the AWS CLI, whose `--custom-rules` expects a
bare JSON **array**, not the file's `{ "_comment": ..., "customRules":
... }` wrapper:

```bash
aws amplify update-app --app-id <APP_ID> \
  --custom-rules "$(jq -c '.customRules' packages/backend.ai-webui-docs/amplify-redirects.json)"
```

Do **not** reintroduce version numbers (e.g. `/26.4/`) into rule targets
— that recreates the manual-reapplication step this design removed.

---

## What is NOT a runbook step

Do not add the following back into the runbook — they were considered and
rejected as part of FR-2729 / FR-2710 F6:

- **Do not manually upload PDFs to the GitHub release.** The
  `build_docs` job in `package.yml` does this automatically (see step 2).
- **Do not manually edit a `docs-archive/<minor>` branch after it is
  pushed.** The orphan branch is the immutable record of that minor's
  documentation. If the archived site is wrong, fix the source on the
  release tag, retag (or hot-fix), and rerun
  `docs-archive-orphan-branch.yml` — overwriting the branch from the
  workflow, never by hand.
- **Do not add patch-level entries to `versions:`.** The site exposes
  minors only (FR-2710 F6). `pdfTag` inside an entry is the patch-level
  tag used to fetch the right PDFs, but `versions:` itself is a list of
  minors.

---

## See also

- ADR 0023: `docs/adr/0023-multi-version-docs-site-from-source-archive-branches.md`
- Workflow: `.github/workflows/docs-archive-orphan-branch.yml`
- Workflow: `.github/workflows/package.yml` (job `build_docs`)
- Config: `packages/backend.ai-webui-docs/docs-toolkit.config.yaml`
