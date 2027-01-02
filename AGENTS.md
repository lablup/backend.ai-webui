# AGENTS.md

## Architecture

A React 19 + Astryx + Relay 20 (GraphQL) web app, also built as an Electron app.

- Dependency direction: `react/` -> `backend.ai-ui` -> `@lablup/ui-common` -> Astryx
- Import Astryx only through `@lablup/ui-common` (ADR 0009). antd is not used (ADR 0019)
- In `react/src` and BUI `src`, a file imports only its own layer and the layers below it (ADR 0073)

| Path | Content |
|---|---|
| `react/` | The app |
| `packages/backend.ai-ui/` | Shared Backend.AI components (BUI). Translations in `src/locale/` |
| `packages/backend.ai-client/` | API client |
| `packages/backend.ai-agent-cli/` | `bai-agent` CLI |
| `packages/backend.ai-review-overlay/` | Review tool for the dev server |
| `packages/backend.ai-graphql-devtools/` | GraphQL panel for the dev server |
| `packages/backend.ai-webui-docs/` | User manual |
| `packages/backend.ai-docs-toolkit*/` | Manual build tool and its example |
| `packages/eslint-config-bai/` | Shared ESLint config |
| `resources/i18n/` | App translations |
| `data/` | GraphQL schema that Relay reads |
| `docs/adr/` | ADRs, indexed by `docs/ARCHITECTURE.md` |
| `e2e/` | Playwright tests. They need a running Backend.AI cluster |
| `e2e-agent/` | E2E flows that an agent runs |
| `user-flows/` | Flow files that the screen capture tool reads |
| `electron-app/`, `src/wsproxy/` | Electron app, WebSocket proxy |
| `config.toml.sample`, `configs/` | Configuration. Copy to `config.toml` |
| `scripts/`, `changes/` | Dev and check scripts, changelog fragments |

## Architecture Decision Records

- Before changing code, read `docs/ARCHITECTURE.md` and the ADRs that cover the area
- Never implement against an ADR in force
- Record a new decision that other code must follow as an ADR in the same PR
- Tell a human before landing a reversal of an ADR (`.claude/rules/adr.md`)

## Read First

Before changing UI in `react/` or `packages/backend.ai-ui/`, read `react/AGENTS.md` (ui-common guide and overrides).

| Work | Read |
|---|---|
| React and TS code | `.github/instructions/react.instructions.md`, a sibling component |
| Translated strings | `.github/instructions/i18n.instructions.md`, `fw:i18n-patterns` |
| Storybook | `.github/instructions/storybook.instructions.md`, `fw:storybook-patterns` |
| E2E | `.github/instructions/e2e.instructions.md` |
| User manual | `.github/instructions/docs.instructions.md`, `fw:docs-writing-guide` |
| ADR | `.github/instructions/adr.instructions.md`, `adr-writing` |
| Terminology | Precedence in `packages/backend.ai-webui-docs/TERMINOLOGY.md` |
| Relay mutations | `relay-mutation-store-updates` |
| Changing or pinning ui-common | `ui-common-change` |
| Brand theme | `theme-builder` |
| Backend.AI data, GraphQL | `bai-agent` |
| Dev server | `DEV_ENVIRONMENT.md` |
| PR review | `REVIEW.md` |

## Pull Requests

- Read the `pr-workflow` skill (`.claude/skills/pr-workflow/SKILL.md`) before creating an issue, a branch or a PR
- Read it before editing a PR or marking it ready
- Create new work items as GitHub issues, never in Jira
- PR title: `prefix(#N): title`. Prefixes: feat, fix, refactor, style, chore
- Never run `gt` (Graphite)

## Rules No Tool Enforces

- The repository is public. Never write a Teams thread URL in an issue, a PR or a comment
- Edit the user manual only when a task asks for documentation work
- Take a PR from draft to ready only through `fw:pr-ready-gate`, never with a bare `gh pr ready`

## Core Guidelines

### Verification Harness

```bash
pnpm run dev            # dev server
pnpm run relay          # after changing a GraphQL query
make i18n               # extract translation strings
bash scripts/verify.sh  # Relay, lint, format, types and gates
devflow verify          # after committing: ESLint and changed tests
node scripts/migration-gates/astryx-token-gate.mjs --strict
```

- `bash scripts/verify.sh` must end with `=== ALL PASS ===` before a PR
- Run the token gate after changing CSS, theme tokens or any `var(--…)`
- An undeclared `var(--name)` produces no error anywhere
- The token gate is report-only in `verify.sh`. The bar is no new findings
- Details: "Checks before a PR" in `DEV_ENVIRONMENT.md`

### React Essentials

- Never remove `'use memo'`. Start each new component and hook body with it
- Forms (ADR 0040): use `<Form ref={formRef}>` by default (`.claude/rules/form-store-ownership.md`)
- Other rules: `.github/instructions/react.instructions.md`, `.claude/rules/`

### Unit Tests

- Read ADR 0036 before writing component or hook tests in `react/src` or BUI `src`
- Mock every API and network boundary. Do not test misuse that the types reject

<!-- BAI-AGENT:start -->
bai-agent · 14 commands
Agent-facing CLI over this checkout: the user manual, the GraphQL schema, the i18n stores and — once logged in — the live manager.
CLI: run every command as `pnpm run bai-agent <cmd>` from the repository root (shown below as `bai-agent ...`).
The proxy runs the bundle, so build it first: `pnpm --filter backend.ai-agent-cli build`. Without the proxy, still from the repository root: `node packages/backend.ai-agent-cli/dist/cli.js <cmd>`.
Preflight, answer-or-link rules and a ready-to-run query cookbook: the `bai-agent` skill, shipped with the CLI (`packages/backend.ai-agent-cli/skill/SKILL.md`, cookbook at `packages/backend.ai-agent-cli/skill/references/query-cookbook.md`) and installed per user by `pnpm run bai-agent init --skill --no-login`.

WORKFLOW — discover, don't guess. Before answering anything about Backend.AI data:
1. `bai-agent doctor --brief` (`doctor --json` for a specific field) — run it ONCE: checkout and stored session in one pass; exit 0 means the environment is ok. Run `bai-agent whoami` only when doctor's session check is `warn` — exit 3 means log in (see RULES).
2. `bai-agent search "<english UI term>"` — START HERE: one ranked list over manual + schema + terminology. Every hit carries the `command:` that opens it.
3. `bai-agent docs show <id>` · `schema show <Type>.<field>` · `explain <Type>.<field>=<VALUE>` — the hit in full. `schema show` is what the SDL declares; `explain` is what it means to a user.
4. `bai-agent query '<document>'` — ask the manager. Validated against the checkout's SDL before any network call. Rows come back carrying `webui_path` / `webui_url` under `data.links` — hand that to the user so they can open it themselves.

OUTPUT: `--json` prints one envelope on stdout — {"apiVersion":"bai-agent/v1","type":…,"data":…}; a failure prints {"apiVersion","error","code","suggestions?","hint?"} on stderr and nothing on stdout. Text is the same data as aligned `key: value` records. `hint` is a concrete next step — a command to run, or for a refused mutation, the WebUI page to do it on — never prose.
`query` results: rows are at `data.result.<rootField>`, links at `data.links[]` (`webui_path` / `webui_url`); the same fields are also inlined on each linked row. When you post-process the envelope (jq/python), print `data.links` too — a filter that drops it drops the answer's link.
Piping through `| head` hides the exit code and truncates doctor's alignment/session checks — read the JSON `code` field or the exit status instead.
EXIT: 0 ok · 1 error (schema_mismatch, version_mismatch, repo_not_found, repo_incomplete, internal) · 2 usage · 3 auth_required · 4 mutation_refused · 5 not_found.

RULES:
- Search in the ENGLISH terms the UI shows ("Resource Group", not "scaling_group"). The index is English-only; a non-English query is normalised through the i18n stores, never translated.
- Never mix GraphQL pagination modes: `first`+`after` XOR `last`+`before` XOR `limit`+`offset`. The `*V2` connections reject a mix at runtime, and page-number paging is `limit`+`offset`. See `.claude/rules/graphql-pagination.md`.
- `schema_mismatch` is YOUR document, not the manager: the checkout's SDL rejected it locally, before any request. Fix it with `schema show <Type>`; never retry it unchanged.
- A mutation runs only with `--allow-mutation` AND a field on the allow-list (`packages/backend.ai-agent-cli/src/mutation-allowlist.ts`). Either miss exits 4 `mutation_refused` before the network. Do not route around it — extend the list in a reviewed PR, or use the WebUI.
- Destructive actions (delete, purge, terminate, revoke) are never run from here. Give the human the WebUI page from the refusal's `hint` and let them press the button.
- Exit 3 `auth_required` → `bai-agent login --endpoint <url>`; take the endpoint and the account from the `webui-connection-info` skill. The CLI never handles a password: `login` borrows the browser's session, and `--paste` covers a browser that cannot reach this machine.
- Cite what the CLI returned: `search`, `docs show` and `explain` carry a deployed-docs `url`. `explain` prints `MISSING` for a piece nothing curates — report that, never fill it in from memory.
- Empty `data.links` means the resource has no addressable page: say so, never compose a WebUI path by hand. A row carrying `webui_link_hint` is the other case — the id you selected cannot build a link; re-run selecting `entityId`. When several rows share a name, pick the link by `id`.
- Never read the session store (`~/.config/backend.ai-agent/sessions`) or reuse its session id outside `bai-agent` — the mutation gate only applies to calls that go through the CLI.
- Run `bai-agent` from wherever you already are, never `cd` first. The synced data copy holds schema, i18n and docs only — no React source, so do not grep it for `.tsx`.
- Re-run `bai-agent init --features agents` after any CLI change and re-sync this block.

COMMANDS:
  version   Print the CLI version and the detected checkout.
  manifest  Print the CLI capability manifest (commands and their flags).
  init      Set this machine up (endpoint, data sync, login, skill), or with --features print the CLAUDE.md agent block.
  doctor    Diagnose the CLI environment and the detected checkout.
  sync      Fetch the checkout data (SDL, i18n, manual) for use outside a WebUI checkout.
  search    Rank manual sections, schema entries and terminology for a query.
  docs      Search the user manual, or print one of its sections.
  schema    Search the GraphQL schema, print one type / field / enum value, or sync the SDL from a backend release.
  login     Hand this machine a WebUI session, through the browser or by pasting one.
  logout    Delete the stored session file. The manager is not contacted.
  whoami    Show the account the stored session belongs to.
  query     Run a raw GraphQL document against the manager, pre-validated against the checkout SDL.
  cookbook  Print a ready-to-run query from the skill cookbook, by entry number or root field.
  explain   Explain what a schema type, field or value means to a WebUI user, tagged by where each piece came from.
<!-- BAI-AGENT:end -->

The `BAI-AGENT` block above is generated; never hand-edit it. See `packages/backend.ai-agent-cli/README.md`.
