---
name: release-train-prep
description: >
  Post a Korean release risk digest to a Microsoft Teams thread, grouped by risk
  category. Runs scripts/release-risk-report.mjs over a ref range and renders the
  result as a short HTML message: new features and change hotspots first, then
  version-gating gaps (@since), untranslated keys, UI without e2e cover, and
  manual gaps. Use when
  someone gives a Teams thread URL and asks to summarize a release, an rc, or a
  branch there — "이번 릴리즈 리스크 팀즈에 올려줘", "이 스레드에 정리해서 알려줘",
  "post the release risk report to Teams", "/release-train-prep". With
  --train it also opens the release train: reads the version from the thread's
  own "Final train to vX.Y.Z" title, creates the "Final Train to v<version>"
  GitHub issue (after user confirm) and posts the kickoff + digest into the
  thread — "트레인 이슈 만들어줘", "릴리즈 트레인 준비해줘", "이 스레드로 트레인
  준비해줘", "release train 시작".
  It ends by asking whether to cut a release now, with a computed recommended
  version; on yes it follows create-release for that version, and on no it stops
  after preparation. A bare "릴리즈 찍어줘 / cut the release / rc 릴리즈" with no
  preparation is create-release, not this skill.
argument-hint: "--from <ref> [--to <ref>] [--train [version]] [--dry-run] [--auto] <Teams URL>"
disable-model-invocation: true
---

# Release Train Prep → Teams

Prepare a release train: turn a ref range into a QA checklist, post it to the
train's Teams thread grouped by risk category, and (with `--train`) open the
`Final Train` GitHub issue. The analysis is done entirely by
`scripts/release-risk-report.mjs`; this skill runs it once, renders Korean
HTML, and posts.

> **Prep first, release only on a yes.** Steps 1–5 and the train kickoff touch the
> train issue and Teams only. The last step asks whether to cut a release; only
> on an explicit pick does the run follow `create-release` for that version — the
> tagging and release logic lives there, never here. If the ask is "릴리즈
> 찍어줘" with no preparation, stop and use `create-release` directly.

> **Skill reference**: Invoke the `teams-workflow` skill for Teams CLI usage.

## Token economics — read this first

These rules cover the digest (steps 1–5); step 6 hands off to `create-release`,
which follows its own.

- **Data gathering is ONE Bash call**: the script emits the whole report as JSON.
  Never loop `gh pr view` over the findings — everything needed is already there.
- **No repository exploration.** Do not open source files, run `git log`, or grep
  the tree to "understand" a finding. The digest reports what the tool found; the
  reader opens the PR if they want detail.
- **No TodoWrite / TaskCreate.** This is linear: run → render → post.

## Arguments

`$ARGUMENTS` may contain these in any order:

- `--from <ref>` — the base of the comparison. When absent, **offer the choices
  below rather than erroring or guessing** (see *Resolving `--from`*).
- `--to <ref>` — defaults to `HEAD`.
- `--dry-run` — preview only, no side effects anywhere: write the HTML to
  `/tmp/release-train-prep-preview.html`, skip the Teams post, and with
  `--train` also skip every tracker action (no issue, no project item) — describe what
  would be created instead. A dry run must never mutate anything.
- `--auto` — skip the confirm-before-post prompt (for cron / unattended runs).
  It also skips step 6: an unattended run never asks about, or cuts, a release.
- `--train [version]` — also open the release train: create the
  `Final Train to v<version>` GitHub issue and post the kickoff into the thread.
  The version may be omitted — it is read from the thread's own title.
  See *Train kickoff* below.
- A Teams thread URL (`teams.microsoft.com/l/message/...`) — **required unless `--dry-run`.**
  There is deliberately no default: posting a release summary to the wrong thread
  is not something to get wrong by omission. If the user did not give one, ask.
  The Teams CLI can only **reply** to an existing thread — it cannot open a new
  channel message — so the thread itself is created by a human first, which
  matches how the team actually runs a train.

## Resolving `--from`

Nothing is inferred silently: no release tag is an ancestor of `main` in this
repository (they live on the release branches, so `git describe` fails on main),
and defaulting to the newest tag would report a whole release to someone who ran
this on a feature branch. But an error is a dead end — **offer the choices**.

**Refresh first.** A stale `origin/main` moves the merge base and quietly changes
every file-based finding, so fetch before offering it:

```bash
git fetch origin main --quiet
LATEST_TAG=$(git tag --sort=-creatordate | head -1)
# Previous tag of the SAME release line (v26.9.0-rc.3 -> the v26.9.0 line):
# an interleaved hotfix tag from another line must not become the "직전 rc".
RELEASE_LINE=${LATEST_TAG%%-*}
PREV_RC=$(git tag --sort=-creatordate | grep -F "$RELEASE_LINE" | sed -n 2p)
# Previous *stable* release, excluding LATEST_TAG itself — when the newest tag
# is already stable, this must yield the one before it, not an empty range.
PREV_STABLE=$(git tag --sort=-creatordate | grep -Ev '\-(rc|alpha|beta)\.|\+' | grep -vxF "$LATEST_TAG" | head -1)
BRANCH=$(git branch --show-current)
```

Then ask with `AskUserQuestion`, putting the option that matches the current HEAD
first and marking it `(Recommended)`. On a feature branch that is the branch diff;
on a release branch or a detached tag it is the release comparison.

| Option | `--from` / `--to` | Answers |
| --- | --- | --- |
| 현재 브랜치가 추가한 것 | `origin/main` (just fetched) | what this PR puts into a release |
| 다음 릴리즈에 쌓인 것 | `$LATEST_TAG` → `HEAD` | what is queued but not yet cut |
| 이번 릴리즈 전체 | `$PREV_STABLE` → `$LATEST_TAG` | what the release as a whole contains |
| 직전 rc 이후 | `$PREV_RC` → `$LATEST_TAG` | what changed in the last rc turn |

Offer the last row only when `$LATEST_TAG` is a prerelease. The two release rows
are far apart in size and answer different questions — at the time of writing,
`$PREV_STABLE..$LATEST_TAG` was 175 commits and `$PREV_RC..$LATEST_TAG` was 18 —
so do not collapse them into one "previous tag" option.

`AskUserQuestion` always offers **Other**, which is how the user supplies a ref
this list does not cover (an older tag, another branch, a SHA) — take that string
verbatim as `--from`. Do not pre-validate it; the script fails loudly on a bad ref.

Say which ref you resolved to in the reply, so a wrong pick is visible before the
message reaches Teams.

## Process

### 1. Run the report — ONE Bash call

Must run from a `backend.ai-webui` checkout; the script shells out to `git` in the
current directory. By this point `$FROM` is whatever *Resolving `--from`* settled on —
the script itself takes no default and exits 2 without one.

```bash
TO="${TO:-HEAD}"   # --to is optional; an empty string would override the script's default
node scripts/release-risk-report.mjs --from "$FROM" --to "$TO" --json > /tmp/release-risk.json
```

If the script exits non-zero, report the message and stop. Do not fall back to
reading git history by hand.

### 2. Read the JSON

Top-level fields:

| Field | Meaning |
| --- | --- |
| `from`, `to`, `base` | the range, and the merge base file comparisons ran from |
| `divergedFrom` | true when `to` forked before `from` moved on — mention the base when true |
| `commits[]` | `{sha, subject, pr, fr, type, scope}` |
| `featureMatrix[]` | `{flag, version, used}` — gates **added inside the range** |
| `gating.gaps[]` | `{key, version, kind, ungated[]}` — new schema fields used without `@since` or an `isManagerVersionCompatibleWith()` guard |
| `hotspots[]` | `{area, commits, prs[]}` — existing-feature churn, most-changed first (`feat` excluded) |
| `undeclared[]` | flags used but never declared, i.e. permanently `false` |
| `risks.noE2E[]` | `{pr, fr, subject, ui[]}` — UI changed, no e2e changed |
| `risks.destructive[]` | `{pr, fr, subject, destructive[]}` — irreversible-flow files |
| `risks.noDocs[]` | `{pr, fr, subject}` — `feat:` that changed a page or component (`react/src/pages|components`, `Dev*` files excluded) with no manual change |
| `risks.noDocsSkipped[]` | `{pr, fr, subject, reason}` — `feat:` with UI files the script set aside (`dev-tooling`, `library-only`, `no-page-surface`). Debugging only — answers "why was #N not flagged?"; the digest never counts or lists them, they already appear under 새 기능 |
| `i18n[]` | `{file, addedCount, missing[], placeholder[]}` per locale file |

### 3. Render the HTML

The digest answers one question for the reader: **릴리즈 준비 때 어떤 기능을
집중적으로 만져봐야 하는가.** Sections in order:

1. **✨ 주요 변경** — the user-facing story: new features, then the existing
   features that changed the most
2. **R2 version-gating gaps** — a query that fails outright on older managers
3. **R2b undeclared flags** — a feature silently off everywhere (omit when empty)
4. **R3 untranslated** — ships visibly broken text
5. **R1 UI without e2e** — the manual-pass list
6. **R5 manual gaps**

R4 (destructive-flow touches) stays in the full `--out` report for reviewers,
but the digest does not carry it — the team asked for feature-level focus, not
file-level caution.

**Keep it short.** A Teams message is read on a phone. Per section list at most
**5** items and append `외 N건` when there are more. For R3, do not list 40 locale
files — collapse to the shape (`대부분의 언어에서 placeholder N개 / 누락 M개`) and
name only the outliers.

**`외 N건` is a size fold, nothing else.** It means "N more of the same kind that
did not fit", so the reader can ask for them and get a list of equals. An item
you drop for a *reason* — not manual material, not user-facing, a false positive
— is never folded into it: either leave it out entirely (the script already
does this for R5) or name it with its reason. The rc.4 thread had to ask what
"외 4건" were because a triage was hiding inside a fold.

**HTML safety**: escape `&`, `<`, `>`, `"`, `'` in every string taken from the JSON
(PR subjects, file paths, flag names) before inserting it. Emit only `<b>`, `<i>`,
`<br/>`, `<ul>`, `<li>`, `<a href="...">`, `<code>`, `<hr/>`. Escape `&` in URLs too.

PR links are `https://github.com/lablup/backend.ai-webui/pull/{pr}`.

Template:

**Name releases, not refs.** The header speaks in release versions: for an
upcoming stable cut from main, `26.8.1 → 26.9.0(예정, 현재 main 기준)` — never a
bare `v26.8.1 → origin/main`, which readers cannot place on the release line.

Template:

```html
<b>🚀 릴리즈 준비 — {이전 정식} → {다음 버전}(예정, 현재 {to} 기준)</b><br/>
커밋 {commits.length}건{, 비교 기준 merge-base <code>{base[0:8]}</code> when divergedFrom}<br/><br/>

<b>✨ 새 기능</b> — {feat 커밋 수}건<br/>
<ul>
  <li><a href="{prUrl}">#{pr}</a> {사용자 관점 한 줄 설명}</li>
</ul>
{외 N건}<br/>

<b>🔧 많이 바뀐 기존 기능</b><br/>
<ul>
  <li><b>{영역 한글명}</b> — 변경 {commits}건 (<a>#{pr}</a>, <a>#{pr}</a>, …)</li>
</ul>
<i>릴리즈 테스트에서 이 기능들을 우선적으로 확인해 주세요.</i><br/><br/>

<b>⚙️ 버전 게이팅 누락</b> — {gating.gaps.length}건<br/>
<ul>
  <li><code>{key}</code> ({version} 추가) — <code>{ungated file}</code>에서 @since 없이 사용</li>
</ul>
<i>낮은 버전 매니저에서 이 쿼리는 실패합니다. @since(version:) 주석 또는 isManagerVersionCompatibleWith() 게이트가 필요합니다.</i><br/><br/>

<b>🌐 미번역</b> — 신규 영어 키 {addedCount}개<br/>
{shape line, then outliers}<br/><br/>

<b>🧪 e2e 미커버 UI 변경</b> — {n}건<br/>
<ul><li><a href="{prUrl}">#{pr}</a> {subject}</li></ul>
{외 N건}<br/><br/>

<b>📖 매뉴얼 미반영</b> — {n}건<br/>
<ul><li><a href="{prUrl}">#{pr}</a> {subject}</li></ul>
{외 N건}
<hr/>
<i>🤖 scripts/release-risk-report.mjs · 결함 목록이 아니라 QA 확인 항목입니다</i>
```

How each special section is written:

- **새 기능**: every `feat` commit, but the line is YOURS to write — a Korean
  sentence describing what the user can now do, synthesized from the subject
  ("pick the model mount subpath with a directory picker" → "모델 마운트 경로를
  디렉터리 탐색기로 선택"). Never paste raw commit subjects here. Cap at ~6
  lines + `외 N건`.
- **많이 바뀐 기존 기능**: `hotspots[]` top ~5. Translate the area token into
  the UI's own term (VFolder → 폴더, Deployment → 배포/디플로이먼트 — the i18n
  label wins, per the terminology precedence), show the change count and 2–3 PR
  links. This is the "여기를 우선 테스트" list.
- **버전 게이팅 (R2)**: gaps ONLY — never enumerate every new gate or schema
  field; a correctly annotated usage is not news. When `gating.gaps` is empty,
  keep the section as the single line `⚙️ 버전 게이팅 누락 — 없음 ✅`: for a
  go/no-go reader, "checked and clean" and "not checked" must not look the same.
- **매뉴얼 미반영 (R5)**: `risks.noDocs[]` is the list and the heading count is
  its length. Feats the script set aside (`risks.noDocsSkipped[]`: dev tooling,
  library-only, no page surface) are not counted and not mentioned — they are
  already in 새 기능 and the commit list. If one of them does deserve a manual
  entry, fix `isManualFacing` in the script rather than editing the digest.

Drop any other section whose count is 0 rather than printing an empty heading.
If every section is empty, post a single line saying the range has no risk
signals.

The closing italic line matters: these are **actions to check**, not confirmed
defects. Do not phrase a finding as a bug.

### 4. Confirm

Unless `--auto`, show the rendered HTML and ask for approval before posting.
Posting to Teams is outward-facing and cannot be unsent cleanly.

### 5. Post

```bash
TEAMS_READER=$(find ~/.claude/plugins -name teams_reader.py 2>/dev/null | head -1)
[ -z "$TEAMS_READER" ] && { echo "FAIL: teams_reader.py not found. Install the fw plugin."; exit 1; }
TEAMS_PYTHON="${TEAMS_PYTHON:-python3}"
export TEAMS_TENANT_ID="${TEAMS_TENANT_ID:-13c6a44d-9b52-4b9e-aa34-0513ee7131f2}"
export TEAMS_CLIENT_ID="${TEAMS_CLIENT_ID:-7a2e1945-3a1c-407f-9780-c573119d1c1b}"

BODY=$(mktemp); LOG=$(mktemp)
cat > "$BODY" <<'HTMLEOF'
<HTML HERE>
HTMLEOF
if "$TEAMS_PYTHON" "$TEAMS_READER" --no-ai-label --reply "$(cat "$BODY")" "$TEAMS_URL" >"$LOG" 2>&1; then
  rm -f "$BODY" "$LOG"; echo "OK"
else
  cat "$LOG"; rm -f "$BODY" "$LOG"; exit 1
fi
```

Pass `--no-ai-label`: the template already carries its own footer.

For `--dry-run`, write the same HTML to `/tmp/release-train-prep-preview.html`
and print the path instead.

### 6. Ask whether to cut a release

Runs last, after step 5 posted the digest (with `--train`, after the kickoff
reply too) or, under `--dry-run`, wrote the preview; a dry run prints the
candidates and the recommendation and stops there. Skip it when the post was
declined at step 4 or failed at step 5, under `--auto`, or when the session
cannot ask (no `AskUserQuestion`).

**Candidates come from `create-release`, not from here.** Read the "If
Arguments Not Provided" section of `.claude/skills/create-release/SKILL.md`
and apply it as written: main's line plus every frozen line still in
progress, the alpha-tag-exists case, and patches only when asked. This skill
keeps no copy of those rules. Shell state does not survive between Bash
calls, so gather what it needs in one call:

```bash
git fetch origin main --tags --quiet
git show origin/main:package.json | jq -r .version
git -c versionsort.suffix=- tag -l 'v[0-9]*' --sort=-version:refname | head -40
```

Read every number from that version-sorted list; plain `git tag -l` sorts
`rc.10` before `rc.2`.

**Pick the recommendation** among those candidates, the release this run was
about:

- `--train`: the train version's line (the version parsed from the thread
  title in Train kickoff; no shell variable carries it into this step).
  Before its freeze, recommend `X.Y.0-rc.0`, not `create-release`'s alpha: a
  train exists to freeze. After it, the line's next rc.
- otherwise, when `--to` is a release tag or `origin/X.Y`: that line's next
  release. A line that already has a stable release takes the patch
  `X.Y.Z+1`; naming the line this way is the "when asked" `create-release`
  requires for a patch.
- otherwise: what `create-release` itself recommends.

Give it a one-line reason from the tag list only (e.g. "26.10 라인 최신 태그
v26.10.0-rc.0, 정식 미출시"). When no candidate is left, say so and skip the
question.

**Ask** with `AskUserQuestion`, "지금 새 릴리즈를 찍을까요?": the
recommendation first, labelled `(Recommended)`, then the other candidates,
then `릴리즈하지 않음`. Each option says what the pick does (tag on `main`,
cut branch `X.Y`, or a release commit on `X.Y`). This card is the release
confirm: given a version, `create-release` tags and pushes without asking
again. **Other** takes a hand-typed version; drop a leading `v`, accept only
`X.Y.Z` or `X.Y.Z-{alpha|beta|rc}.N`, and ask again on anything else.

- **A version is picked** → `create-release` sets `disable-model-invocation`,
  so the Skill tool cannot call it. Read `.claude/skills/create-release/SKILL.md`
  and follow its whole Process with the picked version as `$ARGUMENTS`, the
  same way `create-release` follows `bump-alpha-version`. The token rules at
  the top of this skill do not apply to it.
- **`릴리즈하지 않음`, or no answer** → stop, and end the reply with
  `/create-release <recommended version>` as the next command.

## Train kickoff (`--train [version]`)

The team's release ritual: a human opens a `🚂 Final train to vX.Y.Z` thread,
someone creates the `Final Train to vX.Y.Z` issue, and every bug found during
release testing is linked onto it — as a **blocked by** dependency for
blockers, a `#N` mention for the rest. The stable tag is cut when no blocker
is left open. This mode automates the middle step and seeds the thread with
the digest.

**The whole flow works from just the thread URL.** The human's only manual
step is opening the thread; version and range are inferred from there:

- **Version** — when `--train` carries no version (or the ask is just "이
  스레드로 트레인 준비해줘"), read the thread's ROOT message first
  (`teams_reader.py --no-thread <url>` — its `Subject:` line) and parse the
  version from the title: `/final train to v?(?:WebUI\s*)?(\d+\.\d+\.\d+)/i`
  matches the team's `🚂 Final train to vWebUI 26.9.0` shape. If the title
  yields no version, ask — never guess one from tags.
- **Range** — train mode defaults to `--from $PREV_STABLE --to HEAD` (the
  "이전 정식 → 다음 정식(예정)" comparison the digest header speaks in),
  skipping the usual AskUserQuestion. An explicit `--from` still overrides.

Both inferred values are shown in the issue-creation confirm (step 2), which
is where a wrong parse gets caught — one confirm, not two.

Runs **in addition to** the normal digest flow, sharing its confirm gate. The
thread URL is **required** here even though `--dry-run` normally waives it —
version inference reads it (a dry run too, to show the version it would
use) and the kickoff reply goes there — and under `--dry-run`
every step below is described, not executed. Steps, in order:

1. **Duplicate scan first.** An existing train for the same version is reused,
   never doubled:

   ```bash
   gh search issues --repo lablup/backend.ai-webui --match title "Final Train" \
     --sort created --order desc --limit 10 --json number,title,state,url \
     --jq '.[] | "\(.number)\t\(.state)\t\(.title)"' \
     | grep -iF "$VERSION"
   ```

   List the recent trains and match the version string yourself. Do NOT put
   the version into the search query: search tokenizes `26.9.0`, and a
   tokenized text search for the version once returned nothing for an
   existing "Final Train to v26.9.0" (FR-3663, 2026-09-09) — a `--train` run
   that trusted it would have created a second train. The grep also catches
   the `vWebUI 26.9.0` and bare `26.9.0` spellings alike. Trains from before
   the move to GitHub are their Jira clones and match the same way.

   On a hit, skip creation, use the existing issue, and say so in the reply.

2. **Create the issue — after explicit user confirmation.** Creating an issue
   is outward-facing: show the exact title, type, and body you are about to
   submit and ask (AskUserQuestion) before every creation — no batch
   pre-approval, one confirm per issue. Exact title format
   `Final Train to v$VERSION` — the team greps for this shape (FR-3663,
   FR-3392, FR-3238 all follow it). Type **Epic**, falling back to Task when
   the org has no Epic type.

   The body stays short: the PRs go in one collapsed `<details>` group per
   kind (new features, bug fixes, refactoring, the rest), newest first, each
   line `- #N <subject without its type(scope): prefix>`. An open list of
   every PR (the v26.10.0 train had 655) pushes the sub-issues panel a long
   scroll down; folded, the reader opens the group they need. Each `#N`
   adds a "mentioned" entry to that PR's timeline, which the team accepted
   for clickable links. The repository is public, so the body names the
   kickoff thread without linking it, and nothing from the Teams subject is
   copied in.

   ```bash
   D=$(mktemp -d)
   N_COMMITS=$(jq '.commits | length' /tmp/release-risk.json)
   # one <details> per kind; $l holds the four group labels in order
   cat > "$D/groups.jq" <<'JQ'
   def group: {feat: $l[0], fix: $l[1], refactor: $l[2]}[.type] // $l[3];
   [.commits[] | select(.pr)] | unique_by(.pr | tonumber) | reverse as $p
   | $l[] as $g
   | [$p[] | select(group == $g)] | select(length > 0)
   | "<details>\n<summary>\($g) (\(length))</summary>\n\n"
     + (map("- #\(.pr) \(.subject | sub("^[A-Za-z0-9-]+(\\([^)]*\\))?!?: *"; "") | sub(" \\(#[0-9]+\\)$"; ""))") | join("\n"))
     + "\n\n</details>\n"
   JQ
   PR_GROUPS=$(jq -r -f "$D/groups.jq" /tmp/release-risk.json \
     --argjson l '["New features","Bug fixes","Refactoring","Docs, tests and chores"]')
   # the compare link needs a ref GitHub knows: HEAD / origin/main → main
   case "$TO" in HEAD|origin/main) LINK_TO=main ;; *) LINK_TO=${TO#origin/} ;; esac
   R=https://github.com/lablup/backend.ai-webui
   TYPE=Epic
   gh api orgs/lablup/issue-types --jq '.[].name' | grep -qx Epic || TYPE=Task

   printf 'Final Train to v%s' "$VERSION" > "$D/en-title"
   cat > "$D/en-body" <<EOF
   Release train for v$VERSION. Bugs found during release testing are
   linked here: **blocked by** (issue dependency) for release blockers, a \`#N\`
   mention for non-blocking findings. The stable tag is cut when no blocking
   issue is open.

   Kickoff thread: the v$VERSION Final Train thread in the internal Teams.
   Risk digest at kickoff: see the thread reply posted alongside this issue.

   ## Changes in this train ($FROM → $LINK_TO)
   - Commits: [$FROM...$LINK_TO]($R/compare/$FROM...$LINK_TO) ($N_COMMITS at kickoff)

   $PR_GROUPS
   EOF
   ```

   Write the Korean title and body (`$D/ko-title`, `$D/ko-body`) with the
   same content (run the jq again with `["새 기능","버그 수정","리팩터링","문서, 테스트, 기타"]`
   for the group labels; the PR lines stay English), then create the
   issue through the `fw:issue-i18n` protocol: register both languages
   first, and pass `-F body=@"$D/gh-body"` whose last line is the marker:

   ```bash
   ISSUE_URL=$(gh api -X POST repos/lablup/backend.ai-webui/issues \
     -f title="$(cat "$D/en-title")" -f type="$TYPE" \
     -F body=@"$D/gh-body" --jq .html_url)
   ```

3. **Put it in the current iteration** of Project 41 so it shows on the
   board: `gh project item-add 41 --owner lablup --url "$ISSUE_URL"`, then set
   its iteration field (named `Sprint`) to the current iteration. `gh
   project field-list` returns no iteration ids; read them with GraphQL
   (the iteration whose `startDate` + `duration` days contains today):

   ```bash
   FIELD=$(gh project field-list 41 --owner lablup --format json \
     --jq '.fields[] | select(.name=="Sprint") | .id')
   gh api graphql -f query='query($f:ID!){node(id:$f){... on ProjectV2IterationField{
     configuration{iterations{id title startDate duration}}}}}' -f f="$FIELD" \
     --jq '.data.node.configuration.iterations[]'
   gh project item-edit --project-id <project id> --id <item id> \
     --field-id "$FIELD" --iteration-id <iteration id>
   ```

   Then link the issue's own Teams thread back to the kickoff thread. n8n
   fills the members-only `Teams thread` issue field with a new thread when
   the issue opens, so a member coming from GitHub lands there, not in the
   kickoff thread. Read the field (`fw:github-issue-workflow`, "The Teams
   thread") and reply on that thread with one line,
   `<a href="$TEAMS_URL">v$VERSION Final Train kickoff thread</a>` — Teams is
   internal, so the link may go there. An empty field means n8n has not run
   yet: say so in the report and skip this reply.

4. **Post the kickoff reply** into the thread: the digest as usual, prefixed
   with the train header:

   ```html
   <b>🚂 Final Train to v{VERSION}</b> — <a href="{ISSUE_URL}">#{NUMBER}</a><br/>
   릴리즈 테스트에서 발견되는 버그는 이 이슈에 연결해주세요 —
   블로커는 <b>blocked by</b>, 그 외는 <b>#{NUMBER}</b> 언급으로.<br/><br/>
   {the normal digest body}
   ```

What this mode deliberately does **not** do:

- **Link bugs to the train.** Whether a finding blocks the release is a human
  call, made per bug as it is filed (the `astryx-bug-report` /
  `fw:github-issue-workflow` flow already covers the mechanics).
- **Decide go / no-go.** The open-blocker list is one view away (the train
  issue's **blocked by** dependencies, or `gh pr list --search "#$NUMBER"` for
  the PRs that mention it); it needs no digest.
- **Cut a tag or release on its own.** The train issue is bookkeeping; a
  release is cut only through step 6, on the human's pick, by following
  `create-release`.

## Examples

```bash
# Open the train: version and range inferred from the thread's own title
/release-train-prep --train <teams-url>

# Same, everything explicit
/release-train-prep --train 26.10.0 --from v26.9.0 <teams-url>

# An rc, posted to the release thread
/release-train-prep --from v26.8.1 --to v26.9.0-rc.3 <teams-url>

# What is queued for the next release
/release-train-prep --from v26.8.1 <teams-url>

# One PR's checklist, previewed locally first
/release-train-prep --from origin/main --to FR-3820 --dry-run
```

## Related

- `scripts/release-risk-report.mjs` — the analysis; `--help` for its own flags
- `teams-workflow` (fw) — the Teams CLI, mentions, and images
- `fw:github-issue-workflow` — creating GitHub issues, Project 41 fields, and the `Resolves #N` conventions
- `merged-pr-digest` (fw) — the same post-to-Teams shape for merged PRs
- `create-release` — cutting the tag itself; step 6 follows it, never re-implements it
- `.claude/rules/destructive-confirmation.md` — what R4 asks the reader to re-verify
