# Release Runbook

Operational checklist for the release manager. This file documents what to
do _during_ a release that goes beyond "tag the commit". Background and
design decisions live in ADR 0023 and ADR 0070 (`docs/adr/` at the repo root);
this file is the short, testable checklist.

---

## Docs site multi-version deployment

From v1 of the multi-version docs site (Epic
[FR-2729](https://lablup.atlassian.net/browse/FR-2729)) onward, every
`vMAJOR.MINOR.PATCH` release updates the docs site by itself. Nothing below
needs a person unless a workflow fails or a release lacks a PDF (step 2).
`docs-site-sync.yml` turns red when the site has not caught up with the
repository.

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

> **Live-site propagation (FR-3275).** Amplify builds `main` only when its
> incoming webhook is called, and each build re-renders every archive branch.
> After refreshing an archive, the workflow's final step POSTs the Amplify incoming webhook
> (repo secret `AMPLIFY_DOCS_WEBHOOK_URL`) so the live `/<minor>/` pages
> re-render immediately. If that call fails, `docs-site-sync.yml` requests the
> build again within six hours (step 3). One-time setup: Amplify console → docs app →
> App settings → Build settings → **Incoming webhooks** → create a webhook
> for the branch Amplify builds (`main`), then store its URL as the
> `AMPLIFY_DOCS_WEBHOOK_URL` repository secret. When the secret is missing
> this step only logs a warning, and `docs-site-sync.yml` fails.

### 2. Verify FR-2719's `build_docs` job in `package.yml` succeeded

The `build_docs` job in `.github/workflows/package.yml` runs automatically
on the release tag and uploads four PDFs as release assets:

- `Backend.AI_WebUI_User_Guide_v<version>_en.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_ko.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_ja.pdf`
- `Backend.AI_WebUI_User_Guide_v<version>_th.pdf`

Verify by opening the release page on GitHub and confirming all four PDFs
are attached; the job can pass with a language missing. There is **no manual upload step** — if any PDF is missing,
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

### 3. Versions and latest (automatic, ADR 0070)

The Amplify build runs `scripts/site-versions.mjs resolve`, which reads the
release tags and the `docs-archive/<minor>` branches:

- A release counts once `package.yml` has attached its web bundle
  (`backend.ai-webui-bundle-<version>.zip`) and its PDFs. Until then the site
  shows the previous patch with its PDFs. When PDFs are missing, the release
  counts 30 minutes after the web bundle. A pushed tag alone changes nothing.
- A new minor is added once it has an archive branch and a published stable
  release.
- The highest such release is the latest version, whatever `latest: true` says
  in `docs-toolkit.config.yaml`. Prereleases and `next` never are.
- Each minor shows its newest published patch.

`docs-site-sync.yml` runs on a push to `main` that touches the docs, when
`package.yml` starts and ends for a stable release, every six hours, and by
hand. After a release it first waits for the PDFs. It compares
`https://webui.docs.backend.ai/site-versions.json` with the repository and
requests one build when they differ. A PDF attached later is such a difference.
It fails
when no build that started after the request is live after 30 minutes, or when
the site is still different.

When it fails, its log names what differs. Look for a failed build in the
Amplify console first: one build renders every version, so one broken page
stops them all while the previous site stays up. To compare by hand:

```bash
node packages/backend.ai-webui-docs/scripts/site-versions.mjs check
```

Edit `versions:` in `docs-toolkit.config.yaml` only to retire a minor (delete
its entry; the build adds the newest one back) or to publish one older than the
newest entry (add it, newest first). Do not add a `pdfTag`; the build sets it.

### 4. Redirects: nothing to do on a release (release-invariant since FR-3247)

`packages/backend.ai-webui-docs/amplify-redirects.json` targets only the
version-agnostic `/latest/...` alias, which the docs build emits as part
of the site artifact and re-points to the latest minor on every deploy. A new
latest version (step 3) therefore requires **no change to the redirect rules
and no Amplify console action**.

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
  minors only (FR-2710 F6), and the build sets the patch in `pdfTag`.

---

## See also

- ADR 0023: `docs/adr/0023-multi-version-docs-site-from-source-archive-branches.md`
- ADR 0070: `docs/adr/0070-docs-site-versions-from-release-tags.md`
- Workflow: `.github/workflows/docs-archive-orphan-branch.yml`
- Workflow: `.github/workflows/docs-site-sync.yml`
- Workflow: `.github/workflows/package.yml` (job `build_docs`)
- Config: `packages/backend.ai-webui-docs/docs-toolkit.config.yaml`
