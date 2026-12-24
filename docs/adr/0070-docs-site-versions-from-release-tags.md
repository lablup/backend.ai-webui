# 0070 — Docs site versions from release tags

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `https://webui.docs.backend.ai` showed a release only after a person merged a bot PR that edited `versions:` on `main`. Those PRs stayed open, so the site kept naming old patches.
- The Amplify build now sets the version list, the latest version, and each `pdfTag` itself. It reads the release tags and the `docs-archive/<minor>` branches on `origin`, and it links only to PDFs that exist.
- The latest version is the highest published [stable release](#glossary) that has at least one PDF and an archive branch, compared as numbers. No person confirms it.
- `.github/workflows/docs-site-sync.yml` compares the published site with the repository, requests a build when they differ, and fails when the site does not catch up.
- A [minor](0023-multi-version-docs-site-from-source-archive-branches.md#glossary) and its archive branch `docs-archive/<minor>` are as ADR 0023 defines them. This decision replaces the **Release automation** and **Missing archive** items and the merge step of that ADR. The Amplify app, the archive branches, and the redirects of ADR 0023 stay as they are.

## Context

- **Bot PR**: `docs-version-pdftag-pr.yml` opened a PR against `main` on each stable release. Three such PRs were open on 2026-12-24, and the site named v26.10.0, v26.9.0, and v26.8.1 while v26.10.5, v26.9.10, and v26.8.2 were released.
- **Missing PDFs**: `package.yml` attaches the PDFs minutes after a release is published, and a failed run attaches none. The 26.7 pages linked to PDFs of v26.7.3 that do not exist.
- **Unreported failures**: `docs-archive-orphan-branch.yml` logs only a warning when its webhook call fails, and nothing in the repository learns that an Amplify build failed. One build renders every version, so a failed build stops the updates of all of them.
- **Workflow copies**: A push or release event runs the workflow file of the branch or tag it happened on. A rule kept in such a workflow has to be copied to every release branch.

## Diagram

```mermaid
flowchart LR
  subgraph origin["origin (GitHub)"]
    tags["stable tags vX.Y.Z"]
    arch["docs-archive/MINOR branches"]
    main["main<br/>versions: + toolkit + next docs"]
    pdf["release PDFs"]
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
  pdf -- "HEAD request per language" --> resolve
  resolve -- "rewritten versions:" --> render
  render -- "dist/web" --> record
  record -- "deployed files" --> site
  pkg -- "workflow_run completed" --> sync
  origin -- "expected versions" --> sync
  site -- "site-versions.json" --> sync
  sync -- "one webhook POST when they differ" --> amp
```

## Decision

### 1. The build resolves `versions:`

`amplify.yml` runs `node scripts/site-versions.mjs resolve` in `packages/backend.ai-webui-docs` before it fetches the archives. The command rewrites `versions:` in that checkout's `docs-toolkit.config.yaml` and commits nothing.

| value          | rule                                                                                                                                                                                                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| stable tag     | A tag that matches `^v(\d+\.\d+)\.(\d+)$`. Tags with `-alpha`, `-beta`, `-rc`, or `+` suffixes are ignored. Minors and patches are compared as numbers, so 26.9 is lower than 26.10.                                                                                        |
| stable release | A stable tag whose GitHub Release has a PDF in at least one language. `package.yml` attaches PDFs only after a release is published, so a tag without a published release does not count. The prerelease flag of a GitHub Release is not read; the form of the tag decides. |
| added minor    | A minor that is newer than every listed one and has both a stable release and an archive branch. The command inserts it below `next`, newest first.                                                                                                                         |
| `latest`       | The highest minor in the list that has both a stable release and an archive branch. A `latest: true` committed on `main` does not change the result, and `next` is never latest.                                                                                            |
| `pdfTag`       | The newest stable tag of the minor whose PDFs exist in every language that the `book.config.yaml` of that tag lists. A minor without such a tag gets no `pdfTag` and renders no PDF card.                                                                                   |

### 2. The committed list holds no release data

- **Purpose**: The `versions:` list on `main` names the older minors the site keeps. It carries no `pdfTag`, and a release needs no edit to it. Its one `latest: true` stays because `loadVersions` requires it, and `bai-agent` falls back to it when it cannot read the checkout's version.
- **Retiring a minor**: Deleting an entry removes that minor from the site, as long as a newer minor stays listed. The build adds a deleted newest entry back.
- **Missing archive**: The build leaves out a listed minor whose archive branch does not exist on `origin`.
- **Older minors**: The build never adds a minor older than the newest listed one. A person adds such an entry by hand.

### 3. An unreadable answer fails the build

- **PDF check**: Only HTTP 404 means that a PDF is missing. The command asks up to three times, and any other answer ends the build, so an outage never moves a minor back to an older patch.
- **Git access**: An empty or failed `git ls-remote`, or a failed fetch of an archive branch, ends the build as well. Amplify keeps serving the last successful deployment (ADR 0023).

### 4. One workflow compares the site with the repository

- **Build record**: After the build, `site-versions.mjs record` writes `dist/web/site-versions.json`. It holds the label, `latest`, `pdfTag`, and archive commit of every version, and the git tree ids of the docs package and the toolkit on `main`.
- **Runs**: `docs-site-sync.yml` runs when `package.yml` completes for a release, every six hours, and by hand. Both automatic events use the file on `main`, so release branches need no copy.
- **CDN**: The CDN may keep the record for a year and ignores query strings, but each Amplify deployment clears it. The workflow therefore reads the record of the last deployment.
- **Action**: When the record differs from what the repository would produce, the workflow sends one POST to the Amplify webhook and waits up to 30 minutes. It fails when the site is still different. A failed reading is read again, and a site that matches any state the repository had during the wait passes, because a later push starts its own build. A `concurrency` group lets one run work at a time.
- **Access**: The workflow has `contents: read` and uses the existing secret `AMPLIFY_DOCS_WEBHOOK_URL`.

### 5. The bot PR workflow is removed

- **On `main`**: `docs-version-pdftag-pr.yml` is deleted.
- **On release branches**: The copies there check out `main` and run `scripts/set-version-pdftag.mjs`. That file stays on `main` and does nothing, so those copies find no change and open no PR.

## Rejected alternatives

- **Auto-merge of the bot PR**: This keeps the version history in git. It is rejected because a PR opened with `GITHUB_TOKEN` starts no checks, so the required check `ci-gate` never passes without a bypass right.
- **Direct push to `main` by the workflow**: This needs no PR. It is rejected because it also needs a bypass of the branch protection.
- **Release tag stored in the archive branch**: `docs-archive-orphan-branch.yml` would write the tag next to `src/`. This needs no tag lookup in the build. It is rejected because each release branch runs its own copy of that workflow, and because the archive is written before the PDFs exist.
- **GitHub REST API in the build**: The API reports releases and assets directly. It is rejected because unauthenticated calls are rate limited per address and a token would be a new secret in Amplify.

## Consequences

- **Release steps**: A stable release changes the live site without a merge. The PDFs of the new patch appear once the whole `package.yml` run, desktop builds included, has ended and the next build has run.
- **PDFs as the signal**: A release counts from its first attached PDF, a few minutes after it is published. When every PDF of a new minor fails to build, that minor is not added and the previous latest version stays. The `package.yml` run is red in that case.
- **Version shown**: `pdfTag` is also the patch version the pages show. A patch without PDFs is not shown, although its docs are: 26.7 shows v26.7.0 because v26.7.1 to v26.7.3 have no PDFs. `package.yml` can pass with one language missing, and no workflow reports that the site then stays on the previous patch.
- **Delay**: A lost webhook call or a failed build is retried within six hours.
- **Local builds**: A build that skips `resolve` renders the committed list without PDF cards.

## Sources

- GitHub: #12323.
- Decided 2026-12-24. The maintainer decided that a release becomes the latest version without confirmation, only when it is the highest stable release.
- Runbook: `packages/backend.ai-webui-docs/RELEASE-RUNBOOK.md`.
- Related: [ADR 0023](0023-multi-version-docs-site-from-source-archive-branches.md) (the site, the archive branches, and the redirects), [ADR 0029](0029-user-manual-images-in-git-lfs.md) (images in the archives).

## Glossary

| Term           | Meaning                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| stable release | A stable release is a published GitHub Release whose tag has the form `vMAJOR.MINOR.PATCH` with no suffix. |
