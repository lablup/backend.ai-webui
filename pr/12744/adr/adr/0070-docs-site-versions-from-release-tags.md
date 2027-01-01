# 0070 — Docs site versions from release tags

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `https://webui.docs.backend.ai` showed a release only after a person merged a bot PR that edited `versions:` on `main`. Those PRs stayed open, so the site kept naming old patches.
- The Amplify build now sets the version list, the latest version, and each `pdfTag` itself. It reads the release tags and the `docs-archive/<minor>` branches on `origin`, and it counts a release only once its web bundle and its PDFs can be downloaded.
- The latest version is the highest published [stable release](#glossary) that has an archive branch, compared as numbers. No person confirms it.
- `.github/workflows/docs-site-sync.yml` compares the published site with the repository, requests a build when they differ, and fails when the site does not catch up. Amplify does not build on a push by itself, so a merge that leaves the site unchanged deploys nothing.
- A [minor](0023-multi-version-docs-site-from-source-archive-branches.md#glossary) and its archive branch `docs-archive/<minor>` are as ADR 0023 defines them. This decision replaces the **Release automation** and **Missing archive** items and the merge step of that ADR. The Amplify app, the archive branches, and the redirects of ADR 0023 stay as they are.

## Context

- **Bot PR**: `docs-version-pdftag-pr.yml` opened a PR against `main` on each stable release. Three such PRs were open on 2026-12-24, and the site named v26.10.0, v26.9.0, and v26.8.1 while v26.10.5, v26.9.10, and v26.8.2 were released.
- **Tag before release**: A stable tag can be pushed before its GitHub Release is published. `package.yml` runs on publication and then attaches the web bundle `backend.ai-webui-bundle-<version>.zip`.
- **PDFs after the web bundle**: The PDFs are attached by another job of that run. In eight releases of December 2026 the web bundle came 2 to 3 minutes after the publication and the PDFs 3 to 6 minutes after it, while the desktop builds kept the run going for 10 to 95 minutes.
- **Unreported failures**: `docs-archive-orphan-branch.yml` logs only a warning when its webhook call fails, and nothing in the repository learns that an Amplify build failed. One build renders every version, so a failed build stops the updates of all of them.
- **Needless deployments**: Amplify built on every push to `main`. In December 2026 that was about 300 deployments of seven minutes each, and about 110 of them had something new to publish. Amplify can turn its automatic build off, but it cannot limit it to some paths.
- **Workflow copies**: A push or release event runs the workflow file of the branch or tag it happened on. A rule kept in such a workflow has to be copied to every release branch.

## Diagram

```mermaid
flowchart LR
  subgraph origin["origin (GitHub)"]
    tags["stable tags vX.Y.Z"]
    arch["docs-archive/MINOR branches"]
    main["main<br/>versions: + toolkit + next docs"]
    bundle["release web bundles and PDFs"]
  end
  subgraph amp["Amplify build (amplify.yml)"]
    resolve["site-versions.mjs resolve"]
    render["docs-toolkit build:web"]
    record["site-versions.mjs record"]
  end
  site["webui.docs.backend.ai<br/>pages + site-versions.json"]
  sync["docs-site-sync.yml<br/>site-versions.mjs check"]
  pkg["package.yml on a release"]

  tags -- "git ls-remote" --> resolve
  arch -- "git ls-remote" --> resolve
  main -- "committed versions:" --> resolve
  bundle -- "HEAD requests per tag" --> resolve
  bundle -- "HEAD requests until the PDFs are attached" --> sync
  resolve -- "rewritten versions:" --> render
  render -- "dist/web" --> record
  record -- "deployed files" --> site
  pkg -- "workflow_run requested, completed" --> sync
  main -- "push to a file the site is built from" --> sync
  origin -- "expected versions" --> sync
  site -- "site-versions.json" --> sync
  sync -- "one webhook POST when they differ" --> amp
```

## Decision

### 1. The build resolves `versions:`

`amplify.yml` runs `node scripts/site-versions.mjs resolve` in `packages/backend.ai-webui-docs` before it fetches the archives. The command rewrites `versions:` in that checkout's `docs-toolkit.config.yaml` and commits nothing.

| value          | rule                                                                                                                                                                                                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| stable tag     | A tag that matches `^v(\d+\.\d+)\.(\d+)$`. Tags with `-alpha`, `-beta`, `-rc`, or `+` suffixes are ignored. Minors and patches are compared as numbers, so 26.9 is lower than 26.10.                                                                                                                                                             |
| stable release | A stable tag whose GitHub Release has the web bundle and the PDFs: a full one per language, and from 26.9 on a small one too. Thirty minutes after the web bundle was attached, missing PDFs no longer matter. A tag without a published release has no files. The prerelease flag of a GitHub Release is not read; the form of the tag decides. |
| added minor    | A minor that is newer than every listed one and has both a stable release and an archive branch. The command inserts it below `next`, newest first.                                                                                                                                                                                              |
| `latest`       | The highest minor in the list that has both a stable release and an archive branch. A `latest: true` committed on `main` does not change the result, and `next` is never latest.                                                                                                                                                                 |
| `pdfTag`       | The newest stable release of the minor. The pages show it as the patch version, link its release page, and link its PDFs. A minor without a stable release gets no `pdfTag`.                                                                                                                                                                     |

### 2. The committed list holds no release data

- **Purpose**: The `versions:` list on `main` names the older minors the site keeps. It carries no `pdfTag`, and a release needs no edit to it. Its one `latest: true` stays because `loadVersions` requires it, and `bai-agent` falls back to it when it cannot read the checkout's version.
- **Retiring a minor**: Deleting an entry removes that minor from the site, as long as a newer minor stays listed. The build adds a deleted newest entry back.
- **Missing archive**: The build leaves out a listed minor whose archive branch does not exist on `origin`.
- **Older minors**: The build never adds a minor older than the newest listed one. A person adds such an entry by hand.

### 3. An unreadable answer fails the build

- **Release check**: Only HTTP 404 means that a web bundle or a PDF is missing. The command asks up to three times, and any other answer ends the build, so an outage never moves a minor back to an older patch.
- **Git access**: An empty or failed `git ls-remote`, or a failed fetch of an archive branch, ends the build as well. Amplify keeps serving the last successful deployment (ADR 0023).

### 4. One workflow compares the site with the repository

- **Build record**: After the build, `site-versions.mjs record` writes `dist/web/site-versions.json`. It holds the time at which `resolve` read the releases, the label, `latest`, `pdfTag`, archive commit, and linked PDFs of every version, and an id for everything on `main` that the site is built from. The PDFs are read from the built pages, so a PDF that the build could not reach counts as missing.
- **Site inputs**: `SITE_INPUTS` in `site-versions.mjs` lists the paths that are compared as a whole: the docs package, the toolkit, the two logos in `manifest/`, `amplify.yml`, `customHttp.yml`, `.github/scripts/lfs`, and `.nvmrc`. Two files are compared in part: the `version` of the root `package.json`, which the `next` pages show, and the packages in `pnpm-lock.yaml` that the docs package and the toolkit install, with which one uses which. A new file that the site is built from is added to `SITE_INPUTS` and to the `paths` of the workflow; a test keeps the two lists equal.
- **Runs**: `docs-site-sync.yml` runs on a push to `main` that touches a site input, when `package.yml` starts for a stable release and when it completes, whether it passed or failed, every six hours, and by hand. A prerelease tag, which has a `-`, starts no run. Every automatic event uses the file on `main`, so release branches need no copy.
- **Amplify's automatic build**: It is turned off for the `main` branch of the docs app in the Amplify console. While it is on, every push still deploys, and a push that changes the site deploys twice.
- **CDN**: The CDN may keep the record for a year and ignores query strings, but each Amplify deployment clears it. The workflow therefore reads the record of the last deployment.
- **Action**: When the record differs from what the repository would produce, the workflow sends one POST to the Amplify webhook. It then waits up to 30 minutes for a build that started after the POST, and fails when there is none or the site is still different. A failed reading is read again, and a site that matches any state the repository had during the wait passes. When a push has changed the site inputs and no such build is live after 10 minutes, longer than a build takes, the run ends without an error, so that the run of that push can request its own build. A `concurrency` group lets one run work at a time and keeps only the newest waiting one. The runs of each release have a group of their own, so that neither a push that changes nothing nor another release can replace the build a release needs.
- **Build after a release**: The run that starts with `package.yml` waits up to 40 minutes until the release counts as a stable release, and only then compares. The run at the end of `package.yml` does the same, except that it does not wait for a web bundle that is missing by then, and it finds no difference when the first one did its work. `docs-archive-orphan-branch.yml` requests no build for a release.
- **Access**: The workflow has `contents: read` and uses the existing secret `AMPLIFY_DOCS_WEBHOOK_URL`.

### 5. The bot PR workflow is removed

- **On `main`**: `docs-version-pdftag-pr.yml` is deleted.
- **On release branches**: The copies there check out `main` and run `scripts/set-version-pdftag.mjs`. That file stays on `main` and does nothing, so those copies find no change and open no PR.

## Rejected alternatives

- **Auto-merge of the bot PR**: This keeps the version history in git. It is rejected because a PR opened with `GITHUB_TOKEN` starts no checks, so the required check `ci-gate` never passes without a bypass right.
- **Direct push to `main` by the workflow**: This needs no PR. It is rejected because it also needs a bypass of the branch protection.
- **Release tag stored in the archive branch**: `docs-archive-orphan-branch.yml` would write the tag next to `src/`. This needs no tag lookup in the build. It is rejected because each release branch runs its own copy of that workflow, and because the archive is written before the release is published.
- **PDFs of the previous patch under the new version**: The pages would name the new patch at once and link the older PDFs. It is rejected because the version and the PDFs of a page would not match.
- **Waiting for the PDFs inside the Amplify build**: One build would be enough on the older release branches too. It is rejected because the wait holds up every other build of the site, and because the build cannot tell a published release without files from a tag that is not released yet.
- **GitHub REST API in the build**: The API reports releases and assets directly. It is rejected because unauthenticated calls are rate limited per address and a token would be a new secret in Amplify.

## Consequences

- **Release steps**: A stable release changes the live site without a merge. The new patch version and its PDFs appear together, after the PDFs are attached and one build has run. The desktop builds do not delay them.
- **Failed web bundle**: When the bundle upload fails, the previous patch and the previous latest version stay, and the `package.yml` run is red.
- **Failed PDFs**: The new version appears about 40 minutes after the publication, without the missing PDFs: about 3 minutes until the web bundle, 30 minutes of waiting, and one build. When that run fails too, the run at the end of `package.yml` or the next scheduled one, within six hours, requests the build. A PDF attached later is a difference, so the same runs add it.
- **Archive content**: Until the PDFs are attached, the pages of the minor name the previous patch, while their text already comes from the refreshed archive branch.
- **Release branches cut before this rule**: From 26.7 to 26.10, the copy of `docs-archive-orphan-branch.yml` still requests a build one minute after the publication. That build shows the previous version with its PDFs.
- **Delay**: A lost webhook call or a failed build is retried within six hours, or by the next push that changes the site.
- **Commit on `next`**: The `next` pages name the commit of the last deployment, which can be older than the newest commit on `main`.
- **Local builds**: A build that skips `resolve` renders the committed list, and the pages show the minor instead of the patch version.

## Sources

- GitHub: #12323, #12494 (deployments only when the site changes), #12733 (a release waits for its PDFs).
- Decided 2026-12-24. The maintainer decided that a release becomes the latest version without confirmation, only when it is the highest stable release.
- Runbook: `packages/backend.ai-webui-docs/RELEASE-RUNBOOK.md`.
- Related: [ADR 0023](0023-multi-version-docs-site-from-source-archive-branches.md) (the site, the archive branches, and the redirects), [ADR 0029](0029-user-manual-images-in-git-lfs.md) (images in the archives).

## Glossary

| Term           | Meaning                                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| stable release | A stable release is a published GitHub Release whose tag has the form `vMAJOR.MINOR.PATCH` with no suffix and whose files are attached, as Decision 1 defines it. |
