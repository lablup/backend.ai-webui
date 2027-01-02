# 0080 — CI check of agent rule documents

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- On a PR that changes `AGENTS.md`, `CLAUDE.md` or `.claude/rules/`, CI checks the length of each [rule](#glossary) and of each [rule document](#glossary). Only a new or changed rule has its length checked.
- Every file under `.claude/rules/` has a `paths` frontmatter. Only a file that every session has to read stays without it, listed with its reason in the exemption table of `scripts/check-rule-paths.mjs`.
- The length check is the `doclint` of `lablup/backend.ai`, pinned to one commit.

## Context

- **Rule documents**: An agent reads `AGENTS.md`, `CLAUDE.md` and the files of `.claude/rules/` as instructions when it works in the repository.
- **Path scope**: Claude Code loads a [rule file](#glossary) that has `paths` only in a session that reads a file matching them. It loads a rule file without `paths` in every session.
- **Unscoped rule files**: Many rule files had no `paths`, so a session that only edited documents also read the rules for screen components.
- **No length check**: Nothing checked the length of a rule or of a document. A rule that also holds the reason for a decision grows the text an agent reads in every session.
- **Existing long rules**: The existing documents already have many long rules. A check of every rule would fail a PR that edits one line of such a document.

## Diagram

```mermaid
flowchart LR
  pr["Merge commit of the PR"] -- "rule documents that differ from HEAD^1" --> lint["scripts/doclint.sh<br/>pinned doclint"]
  config["doclint.yaml"] -- "target paths and character limits" --> lint
  pr -- "every file of .claude/rules" --> paths["scripts/check-rule-paths.mjs"]
  exempt["Exemption table"] -- "files kept without paths" --> paths
  lint -- "rules and documents over a limit" --> job["Rule documents workflow"]
  paths -- "files without paths, stale exemptions" --> job
  job -- "failed pull_request workflow" --> gate["ci-gate"]
```

## Decision

### 1. Length limits

The check covers `AGENTS.md` and `CLAUDE.md` in every folder, and the documents of `.claude/rules/`. The limits are in `rules` of the root `doclint.yaml`.

| Item            | Key                 | Value             | Result                                                                                                                                                                            |
| --------------- | ------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One rule        | `max_rule_chars`    | 120 characters    | A new or changed rule over the value fails.                                                                                                                                       |
| Document notice | `notice_file_chars` | 8,000 characters  | The PR that first takes a document over the value fails. A document already over it and at most 20,000 characters is only reported on a `review:` line.                           |
| Document limit  | `max_file_chars`    | 20,000 characters | A document that is over the value after the change and longer than before fails, also one that was at or under it before. One over the value that is not longer is only reported. |

The check does not count the generated blocks between the `UI-COMMON` and `BAI-AGENT` markers.

### 2. What the check compares

- **Changed rules only**: The workflow runs the check with `--base HEAD^1`, and `doclint` checks the length of a rule only when the previous document does not have the same text. A PR that edits another line of a document with old long rules passes.
- **No base, no rule check**: Without `--base`, `doclint` checks no rule length and only reports the documents over 8,000 characters.

### 3. `paths` of a rule file

- **Required paths**: Every `.md` file under `.claude/rules/` has a non-empty `paths` frontmatter. `scripts/check-rule-paths.mjs` checks it.
- **Exemption table**: A file kept without `paths` is listed with its reason in a table inside the script. The check fails when a listed file does not exist or has `paths`.

| Exempted file             | Reason                                     |
| ------------------------- | ------------------------------------------ |
| `adr.md`                  | An agent reads it before any code change.  |
| `review-ignored-paths.md` | A review reads the diff and opens no file. |

### 4. Pinned doclint

- **Single pin**: `scripts/doclint.sh` installs one commit of `github.com/lablup/backend.ai/tools/doclint` with `go install` and runs it. The commit is written only in this file, and the script does not use a `doclint` on `PATH`.
- **Install location**: The script keeps the binary in the gitignored `node_modules/.cache/doclint/<commit>/` and reuses it.

### 5. Where the checks run

- **Workflow**: `.github/workflows/rule-docs.yml` runs only on a PR that changes a rule document, `doclint.yaml`, one of the two scripts or the workflow itself, and it runs both checks.
- **Local verification**: `scripts/verify.sh` runs only the `paths` check. The length check needs Go, so a person runs it with `scripts/doclint.sh check --base <ref>`.

## Rejected alternatives

- **Check of every rule**: Every document would meet the limits. Rejected, because every PR that changes a document would fail until someone fixes all old long rules.
- **Edit hook or pre-commit hook**: The author would learn of a long rule earlier. Rejected, because every work environment would need Go and `doclint`.
- **`doclint` from `PATH`**: No install step would be needed. Rejected, because environments have different versions, so the same document would get different results.
- **A length check script in this repository**: Go would not be needed. Rejected, because the repository would maintain its own Markdown parser that splits a document into rules.

## Consequences

- **Smaller sessions**: A session that reads no screen file does not read the screen rules.
- **New rule files**: A PR that adds a rule file sets `paths` or adds the reason to the exemption table.
- **Oversized documents**: A PR cannot make a document longer when the result is over 20,000 characters. A document already over it passes only in a PR that shortens it or keeps its length.
- **Moved rules**: The check compares each document with its own previous text, so a long rule moved to another document is checked as a new rule.
- **Path coverage**: The script checks only that `paths` is not empty. It does not check that a path matches a file.
- **Merge block**: `ci-gate`, the one required check on `main`, fails when any `pull_request` workflow on the head commit failed, so a failure of this check blocks a merge into `main`. GitHub does not block a merge into `v2`.
- **Pin update**: A newer `doclint` needs a new commit in `scripts/doclint.sh`. When the required Go version rises, the `go-version` of the workflow changes too.

## Sources

- #11969 — the issue that tracks moving the `v2` branch to the v2 Go API, which `v2` PRs refer to.
- [doclint](https://github.com/lablup/backend.ai/tree/555356721a98cfbe290ca7d93799bc3d49f94955/tools/doclint) — the check criteria at the pinned commit.
- `.claude/rules/adr.md` — a new guardrail that review will enforce needs an ADR.
- Decided 2027-01-02.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the same approach in ESLint, which keeps existing violations and blocks new ones).

## Glossary

| Term          | Meaning                                                                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| rule          | The unit whose characters `doclint` counts: one list item, one paragraph or one table cell. Code blocks, headings, frontmatter and link addresses are not counted as rules. |
| rule file     | A Markdown file under `.claude/rules/`.                                                                                                                                     |
| rule document | An `AGENTS.md`, a `CLAUDE.md` or a rule file, which an agent reads as instructions.                                                                                         |
