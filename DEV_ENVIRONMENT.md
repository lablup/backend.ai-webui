# Development Environment

The Backend.AI WebUI dev server runs behind [Portless](https://github.com/vercel-labs/portless), which assigns each branch a stable `*.localhost` subdomain. No more port offsets, no more port conflicts between worktrees.

## No global install required

`portless` is bundled as a `devDependency`. After `pnpm install`, `pnpm run dev` invokes the project-local Portless binary — no `npm install -g portless` needed.

Safari (and some corporate network setups) need `/etc/hosts` entries for `*.localhost` resolution:

```bash
sudo pnpm exec portless hosts sync   # one-time
```

## Starting the dev server

In two terminals:

```bash
# Terminal 1 — TypeScript watch + Relay watch + CRA dev server (via Portless)
pnpm run dev

# Terminal 2 — WebSocket proxy (plain, fixed port 5050)
pnpm run wsproxy
```

`pnpm run dev` automatically starts the Portless daemon on port 1355 (idempotent — no-op if already running) and prints the assigned URL on startup, for example:

```
-> https://fr-2701.localhost:1355
```

Open that URL in your browser. Portless 0.10+ serves HTTPS/2 by default; the local CA is auto-installed in your system keychain on first start (no `sudo` on macOS).

### Why port 1355?

Portless's default daemon port is 443, which requires `sudo`. `dev.mjs` starts the daemon with `-p 1355` so dev never prompts for a password.

To pin a different daemon port on a machine — for example, when another Portless daemon is already running — export `PORTLESS_PORT` in your shell rc:

```bash
export PORTLESS_PORT=1356
```

When `PORTLESS_PORT` is set, `dev.mjs` skips its explicit `-p` flag entirely and lets Portless read the env var itself — both for the daemon start and for subsequent `portless` client calls (`portless run`, `portless list`, …) — so daemon and clients stay aligned via a single source of truth.

The remaining `*.localhost:1355` URLs and `portless proxy start -p 1355` examples in this document describe the default. When `PORTLESS_PORT` is set, substitute its value in those URLs and commands.

### Hostname rules

`scripts/dev.mjs` picks the Portless app name as follows:

1. If the current git branch matches `FR-XXXX` (case-insensitive — `fr-XXXX`, `feat/FR-XXXX-...`, `04-24-feat_fr-2701_...`), the hostname becomes `fr-XXXX.localhost:1355`.
   A branch for a GitHub issue (`type/gh-N-slug`) gets `gh-N.localhost:1355` the same way; wherever this document says `fr-XXXX`, read `gh-N` for such a branch.
2. Otherwise it falls back to `portless run`, which yields `<branch>.<project>.localhost:1355` automatically.

Why issue-number names: long branch names trigger a TLS-cert generation issue under HTTPS. Short, predictable names sidestep that and are also easier to read and bookmark.

## Optional: fix the React dev server port

By default Portless assigns a random free port to CRA (4000–4999). If you need a fixed port — for example to point an existing browser tab or external integration at it — set `PORT` when running `dev`:

```bash
PORT=9081 pnpm run dev
```

Portless then proxies `https://<name>.localhost:1355` to `http://localhost:9081`, and CRA listens directly on 9081.

## Multiple instances / worktrees

Each worktree picks up its own branch's FR number, so two worktrees on different issues (`fr-2701` and `fr-2890`) coexist on `fr-2701.localhost:1355` and `fr-2890.localhost:1355` without conflict. Two worktrees on the **same** branch will collide; `dev.mjs` passes `--force` so the second one overrides the first registration. Run only one of them at a time.

## Sharing a dev server with the team (dev-gw)

`*.localhost:1355` only resolves on the box that runs the dev server. To let anyone on the dev VPN open it as a plain link, the **box** joins the team gateway once:

```bash
dev-gw join <box>   # installed by fw:setup-remote-env
```

That registers the box with the gateway and writes `~/.config/fw/dev-gw.json`. From then on, every `pnpm run dev` prints the shareable URL alongside the local one:

```
-- Team share URL: https://fr-2701--jongeun.frontend.internal.lablup.ai (dev VPN, via dev-gw)
```

The URL is the config's `share_base` with `{app}` replaced by the same Portless app name as in the local URL: `https://<app>--<box>.<public domain>`, one DNS label under a publicly trusted wildcard certificate. A box that joined before the internal domain still has `http://<app>.<box>.<gateway-domain>` (`10-82-0-159.sslip.io`) until it re-runs `dev-gw join`; those links, and old ones in PR comments, keep working. The gateway rewrites the `Host` header to `<app>.localhost:<PORTLESS_PORT>` before forwarding, so **Portless, Vite, and `dev.mjs` need no configuration for it** — the URL is the only difference.

Notes:

- **Dev VPN only.** The gateway is reachable only from the VPN and dev-net ranges. The internal domain is HTTPS (plain http redirects to it); the legacy sslip.io form is plain HTTP. An https page cannot call an `http://` API endpoint, so on a re-joined box `dev.mjs` also prints the legacy http URL (from `legacy_share_base`): share that one when the server's endpoint is `http://`. `advertise.sh` still posts the https URL, because it does not know the endpoint.
- **`<app>--<box>` must fit in 63 characters.** On the internal domain `dev.mjs` (and `advertise.sh boot-env`) shortens the descriptive tail of the app name to fit; a name that still does not fit or an app named exactly `box` (reserved for the box's bare address `https://box--<box>.…`) gets an "unavailable" line instead of a URL.
- **The share URL is unauthenticated.** Anyone on the dev VPN or in dev-net can open it, and the dev bundle they receive contains every `VITE_*` value from your `.env.development.local` — including `VITE_DEFAULT_EMAIL` / `VITE_DEFAULT_PASSWORD` if you set them (see the `SECURITY:` note in `.env.development.local.sample`). Don't run a shared dev server with credentials you would not hand to the whole team.
- **Changing `PORTLESS_PORT` requires re-running `dev-gw join`.** The gateway forwards to the port recorded at join time; when they differ, `dev.mjs` says so and prints no URL.
- `dev.mjs` also exposes the URL to the React bundle as `VITE_DEV_SHARE_URL`. Set `DEV_GW_CONFIG` to read the config from a different path.
- When the app name is auto-derived by `portless run` (no `FR-XXXX` or `gh-N` branch, no `PORTLESS_APP_NAME`), `dev.mjs` prints the pattern instead of a concrete URL — substitute the name Portless prints. On the internal domain a dotted name (a worktree's `<branch>.<project>`) cannot be routed, so set `PORTLESS_APP_NAME` there.

## Dev servers and test accounts (`pnpm run dev-env`)

Which API server a dev session talks to, and which test account it logs in with, live in the team's catalog on the team PR board ([lablup-pr-board](https://github.com/lablup/lablup-pr-board), running on the dev box gateway host) — not in this repository and not in anyone's notes. Anyone on the dev VPN can read and edit it on the board's **Catalog** page (`https://board.<public domain>/`, formerly `http://board.<domain>/`). The board also serves it at `/api/catalog` to anyone holding a catalog token (below), so **treat the catalog as visible to the whole team: store only passwords that may be shared that widely, and leave the others empty — the person logging in types them.** Every save keeps the previous version (the newest 50), so a bad edit is undone by loading an earlier version on the Catalog page and saving it again.

**Agents** choose a server and account with the `fw:webui-connection-info` skill (the `fw` plugin of [lablup/claude-mp](https://github.com/lablup/claude-mp), 28.1.0 or later): it reads this catalog, applies the selection rules (live, manager version, `config.toml` switches, tags and notes, least-privileged role) and hands the pick to `pnpm run dev-env` below.

`pnpm run dev-env` reads that endpoint and writes the pick into the three git-ignored files that already consume it:

- `.env.development.local` — `VITE_DEFAULT_API_ENDPOINT` / `VITE_DEFAULT_EMAIL` / `VITE_DEFAULT_PASSWORD`, the login-screen pre-fill.
- `e2e/envs/.env.playwright` — `E2E_WEBSERVER_ENDPOINT` and the `E2E_*_EMAIL` / `E2E_*_PASSWORD` pairs.
- `config.toml` — the keys the app still reads at `/config.toml` (ADR 0028, section 3: `general.connectionMode`, `general.signupSupport`, `general.apiDomainName`, `general.enableWebMCP`, `[wsproxy]`, `[server]`, `[license]`): `config.toml.sample` with its `[description]` placeholders disabled, the server's probed values of those keys on top, then any `--set` overrides of them. Every other setting is the backend's System Settings (app config), which the dev server reads as is; `use` never writes one. Without this file Vite's SPA fallback answers `/config.toml` with `index.html` and every switch silently takes its default — `pnpm run dev` prints a warning when it is missing.

| Command                                                                                     | Does                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run dev-env status`                                                                   | Where the catalog came from, when it was updated, counts, accounts without a password, probe health                                                                                                                  |
| `pnpm run dev-env list [--json]`                                                            | Servers (with live/down status and manager version), accounts, tags and notes — never a password                                                                                                                     |
| `pnpm run dev-env config <server> [--all] [--json]`                                         | The server's probed `config.toml`: the file-only switches, or every key with `--all`                                                                                                                                 |
| `pnpm run dev-env get <server> <account> [--json]`                                          | One account, password included when the catalog has one                                                                                                                                                              |
| `pnpm run dev-env use <server> [account] [--no-password] [--set <section>.<key>=<value> …]` | Write all three files; `account` defaults to `user`; each `--set` overrides one file-only key in `config.toml` (a System Settings key is skipped with a warning)                                                     |
| `pnpm run dev-env compat [--branch <name>] [--json]`                                        | The manager compatibility policy for this branch: the supported floor line, every manager line from it up to the branch's own line with the servers on each, and the version gates at or below the floor (see below) |

`<account>` is a role (`user`, `project-admin`, `admin`) or an email. A role picks the first account with that role in the catalog's order; when others share it, `get` and `use` print `also: <emails> — pass the email to pick one`.

Every command asks the board, so there is no local copy to go stale. `use` only replaces the keys it owns; every other line of both env files is left alone. Restart `pnpm run dev` afterwards — Vite reads env at server start; `config.toml` alone is watched, so a running server reloads it on its own. A `VITE_DEFAULT_*` variable exported in the shell wins over the file; `use` warns when one is in the way.

`config.toml` is rewritten whole on every `use` (its first line says so and names the server and overrides it was built from), so a switch a PR needs is repeated on each `use`: `pnpm run dev-env use staging-latest --set general.signupSupport=true`. The value is a TOML literal (`true`, `3`, `"SESSION"`) or, failing that, a string. A hand-written `config.toml` — any file without that first line — is kept as it is; `--set` still edits it in place. `use` never copies `general.apiEndpoint` / `apiEndpointText` (the login endpoint is `.env.development.local`'s job, and a baked endpoint disables API sign-in) or `plugin.*` (bundle files the deployment has and a worktree does not). A PR whose change sits behind one of these keys says so in its body with a `Config:` line — `Config: general.apiDomainName = "default"` — which the `dev-server` skill turns into `--set`. A change behind a System Settings value (`resources.openPortToPublic`, `general.enableModelFolders`, …) names that setting in the PR body instead; the reviewer sees it as the backend's System Settings has it (`/admin/system-settings`), and `use` prints a warning rather than write it to `config.toml`.

`use` never writes an empty password. For an account the catalog has no password for, a box owner can write the password into their own git-ignored file by hand (`VITE_DEFAULT_PASSWORD`, or the slot's `E2E_*_PASSWORD`): `use` keeps that line as long as the email line beside it names the same account (case-insensitive) and says so, and removes it otherwise, so another account's password never lingers. With nothing kept it prints a note that the password is typed at login.

In `e2e/envs/.env.playwright`, `use` fills `E2E_ADMIN_*` from the server's first `admin`, `E2E_USER_*` and `E2E_USER2_*` from its first and second `user`, and `E2E_PROJECT_ADMIN_*` from its first `project-admin`, removing the pair of a slot the server cannot fill. Nothing in `e2e/` reads `E2E_PROJECT_ADMIN_*` yet; it is written for tests to come. `E2E_MONITOR_*` and `E2E_DOMAIN_ADMIN_*` are not filled by `use`, and lines you wrote for them are left as they are. `e2e/utils/test-util.ts` falls back to the sample's default accounts (`admin@lablup.com`, …) for any `E2E_ADMIN_*`, `E2E_USER_*` or `E2E_USER2_*` value that is missing, so `use` warns, naming each slot the server left without an account or a password.

`--no-password` leaves the password out of the pre-fill. A dev server shared through dev-gw hands every `VITE_*` value to whoever opens the share URL (see the notes above); a password that came from the catalog is already visible to that same audience, so pre-filling it there is fine. Use `--no-password` when the password is one you wrote by hand and is not in the catalog.

The board shares the gateway's domain, which `dev-env` reads from `~/.config/fw/dev-gw.json` (written by `dev-gw join`, see above; `DEV_GW_CONFIG` points elsewhere): `https://board.<public_domain>/api/catalog`, or `http://board.<domain>/api/catalog` on a box whose config has no `public_domain` yet (plain http there, because Node's `fetch` rejects the legacy gateway's internal CA). Without that file, set `WEBUI_DEV_ENV_CATALOG_URL` to the catalog URL, or `WEBUI_DEV_ENV_CATALOG` to a JSON file of the same shape (for tests and for a box that has not joined the gateway).

The board answers `/api/catalog` only with a **catalog token**: a catalog-only `prbcat_…` token issued at `https://board.<public_domain>/auth/cli-token`. Put it in `LABLUP_PR_BOARD_TOKEN`, or in `~/.config/lablup-pr-board/token` (`chmod 600`; the variable wins), and `dev-env` sends it as `Authorization: Bearer …` — the same places `fw:webui-connection-info` reads it from, so the `dev-server` and `walkthrough` skills need nothing more. Only a value of the form `prbcat_…` (letters, digits, `_`, `-`) is sent; anything else, a GitHub token included, stops the command before any request, as does a token file that exists but cannot be read. The token goes over https, or plain http to this machine only, never to the legacy `http://board.<domain>/` (re-join with `dev-gw join` to reach the board over https). On a 401 or 403 the command says whether no token was found or the board rejected it, and where to get one.

### What goes in an entry

A server has a `name` (a lowercase slug), an `endpoint`, `tags` and `notes`; its state is probed (below). Each account has a `role` (`user`, `project-admin` or `admin`; several accounts may share one), an `email` (unique on its server, case-insensitive), an optional `password`, and its own `tags` and `notes`. Nothing in the catalog carries a hand-entered verification date: the probe is the only freshness signal. Tags are free words an agent filters on, e.g. `multi-project`, `plugin:fair-share`, `no-destructive`.

The board probes every server about every five minutes and `list` shows the result — `live · manager 25.15.0 · checked 3m ago`, `DOWN since … (was 25.15.0): <error>`, or `not checked yet`. `use` and `get` still work on a server that is down, with a warning. Manager and API versions come from that probe, so do not write them into notes.

The probe also fetches the deployment's public `<endpoint>/config.toml`, and `list` prints its deployment switches in one line under each server — e.g. `config: SESSION -signupSupport`, or `config: none (<error>)` for an endpoint that does not serve one (a bare manager endpoint, for instance). `pnpm run dev-env config <server>` prints them as a table. Switches are probed too, so do not write them into notes either. The list of keys (`MANAGER_CONFIG_KEYS` in `scripts/dev-env-lib.mjs`) is shared with the board's Catalog page.

Write in the notes what cannot be queried: what the server is for, what must not be touched, known breakage, why the account exists. What the manager can answer — an account's projects, a resource group's settings — is better asked of it (`bai-agent query`) than copied here.

A server may also say what it `tracks`: `main` (a box built from backend.ai's `main` branch) or a manager line such as `26.9`. The board compares the probed manager version with what GitHub says that track currently is (`main`'s `VERSION` file, or the newest release of the line) and `list` shows the result next to the version — `tracks main (current)` or `tracks 26.9 (behind: expected 26.9.4)`. A version string alone cannot tell a `main` build from the pre-release it is named after, which is why the server declares it.

### Manager compatibility policy (`pnpm run dev-env compat`)

The oldest manager line a webui branch must keep working on (the **floor**) is declared in the same catalog, as `policy.webui.branches[<branch>].min_manager_line`, keyed by webui branch: `main`, or a release branch named `X.Y`. The value is not written in any ADR or document of this repository (ADR 0011). One constant repeats it for the sign-in check: `MIN_SUPPORTED_MANAGER_LINE` in `packages/backend.ai-client/src/manager-compat.ts` (ADR 0052). A branch supports **every manager minor line from its floor up to its own line, each at that line's latest patch**: webui `main` runs up to backend.ai's `main` branch, webui `X.Y` up to manager line `X.Y`. The floor is the nearest manager LTS line at or below the branch's own version; when the next manager release (the one on backend.ai `main`) is itself an LTS, `main`'s floor is `main` and the range is `main` alone. A branch missing from the policy is not maintained.

`pnpm run dev-env compat` reads the entry for the checked-out branch (`--branch <name>` overrides; a release branch reads its own entry and any other branch reads `main`) and prints the floor with its latest patch, the range line by line with the live catalog servers on each — a line with no server is a coverage gap, flagged with a warning; the `main` entry lists the servers that `track` `main` — any live server below the floor, and the version gates in application code — `isManagerVersionCompatibleWith('V')`, `@since(version: "V")`, `@deprecatedSince(version: "V")` and their array forms (`isManagerVersionCompatibleWith([...])`, `@sinceMultiple`, `@deprecatedSinceMultiple`) under `react/src`, `packages/backend.ai-ui/src` and `packages/backend.ai-client/src`, skipping `__generated__`, tests, stories and `.doc.ts` catalog entries — whose version is at or below the floor line (for a floor of `main`, the line of `main`'s `VERSION`), with `file:line`. Those gates are the ones ADR 0010 says to delete along with their fallback branches; a backport array that still carries a newer entry stays. The board computes the range (`resolved`) from GitHub's release list and the probed servers; when it sends none, the command computes the same from the catalog it has. It is a report: without a gateway config, with the board unreachable, or against a board that predates the policy it prints one notice and exits 0, and `scripts/verify.sh` runs it as the report-only `Compat floor` lane. Raising the floor is a catalog edit followed by a PR that deletes what the command lists and raises `MIN_SUPPORTED_MANAGER_LINE` to the new line.

## Theme color for visual differentiation

Create `.env.development.local` (copy from `.env.development.local.sample`) and set:

```bash
VITE_THEME_HEADER_COLOR=#7C3AED
```

Vite auto-loads `VITE_*` vars from this file and exposes them on `import.meta.env` for the React app, tinting the header so you can tell multiple instances apart at a glance. You can also export `VITE_THEME_HEADER_COLOR` in the shell — same effect, no file edit needed.

## Review overlay (`VITE_DEV_REVIEW_OVERLAY`)

**On by default** on a dev server, and in a production build only where `VITE_REVIEW_OVERLAY_BUILD` opts in (see below) — otherwise the plugin is `apply: 'serve'` and the host-side route-label component folds away, so `vite build` drops both. To turn it off for a session, set it in `.env.development.local` or the shell before `pnpm run dev`:

```bash
VITE_DEV_REVIEW_OVERLAY=0
```

The dev server injects the review overlay (`packages/backend.ai-review-overlay/`). ⌘⌃C picks an element — react-grab's own selection UI, so a drag selects a region — and the composer's "Add to set" (⌘⏎) adds it to the set without touching the clipboard, while ⌘⌥⏎ (or the button with ⌥ held, labelled "Add & copy") adds it and copies the whole set at once; the dock copies a `#bai=v3` markdown block to paste into the PR comment, the PR's Teams thread, or a Claude prompt. One copy carries two clipboard flavours: the markdown for a plain textarea, and the rendered HTML for a rich editor such as Teams.

Opening that block's link back on a dev server is the read side, and it is a **deep link only**: the fragment `#bai=v3.<id>.<anchor>` carries the whole anchor, so the page applies the block's path and query, finds the element (retrying for ~10 s while the SPA renders) and pins it with the block's landmark label (`<route> › <landmark> › <tag "text">`) plus the pin id, the component and the reviewer's note, which rides in the anchor. Nothing is looked up anywhere — the dev server reads no channel, serves no pin list and polls nothing; GitHub's unresolved threads are where a pin's state lives. A link with no anchor is plain text, an old `#bai-review=` link gets one toast, and an element that cannot be found gets one toast.

Pins the tab has made are kept as a set, listed in the overlay's dock. Without ⌥ the composer never writes the clipboard, so several pins can be left before one "Copy all" from the dock. The dock's rows copy one pin on its own, reorder them, remove them, and edit a pin's note (✏️). Editing changes the pin's **id** whenever it changes the note the anchor carries — the id is a fingerprint of the anchor, and the `review-pins` CLI verifies it against the block's marker. `review-pins parse` leaves walkthrough stops out unless `--include-stops` is given, so a walkthrough comment never reads as findings. Only the first `NOTE_MAX` characters ride in the anchor, so an edit past that cap keeps the id while the block still changes. Either way a comment already pasted keeps the old text: press "Copy all" and paste it again.

**Guided mode (a walkthrough).** A `#bai=v3` link whose parts are all **stops** — pins the implementing session authored, carrying what changed (`ch`) and what to check (`ck`) — is not a reviewer's set and does not merge into the draft: it opens as a read-only **walkthrough** in its own `sessionStorage` key, so the reviewer's own pins and the dock's "Copy all" are untouched. Each located stop's element gets a docs-style **mark** (tint by `added`/`modified`, dashed orange outline, ordinal badge, `✓ viewed` / `✎ comment`), a **navigator** pill sits bottom-right (`N pages · M changes │ i / M · k viewed │ ✎ Copy N comments │ ‹ › ☰`), and a popover shows the current stop with its `old → new` line, its GitHub code links and a comment box. `‹ ›` step in set order and cross pages through the app's own router (the host publishes `navigate` on `window.__BAI_REVIEW__`; a document without one falls back to a full reload), and a stop behind a modal stays "waiting" with its `via` sentence until the modal opens. A part the decoder cannot read — what a chat client's truncation leaves behind — does not veto the mode: the link opens on the stops that survived, and the banner and the `☰` panel say how many were lost. Keys are read by `e.code` so an IME cannot eat them: `n`/`]`, `p`/`[`, `v` viewed, `m` comment, `c` ref, `Esc`. Viewed ticks and comments live in `localStorage` keyed by the head the stops were minted for; `✎ Copy N comments` writes one ordinary `bai-review` block per comment — the stop's anchor with every stop field (`ck`, `ch`, `code`, …) stripped and the comment as its note, so `pnpm run review-pins parse` counts them among the findings it answers instead of skipping them as stops — each carrying a `re: stop k · <id>` line that names the stop it answers. `c` (`Copy ref`) writes the same stripped ordinary pin for the stop under the cursor.

`/__review/state` (GET only, no parameters) answers `{pr, repo, branch, source, root, head}`. `pr` / `repo` / `branch` / `source` are the write side's, so a copied block can carry the PR number. `root` is `git rev-parse --show-toplevel` on the box, and it is what the client strips off react-grab's source paths: a workspace package lives above the Vite root and is served through `/@fs/<absolute path>`, so without it a stack frame would carry the driver's home directory into a public PR comment. When the endpoint does not answer, the client drops the source location instead of printing it. `head` is `git rev-parse HEAD` on the box — the boot record carries no sha — and it is what the walkthrough banner compares against the head its stops were minted for.

## Review overlay in a build (`VITE_REVIEW_OVERLAY_BUILD`)

**Opt-in, off by default.** `VITE_REVIEW_OVERLAY_BUILD=1` (or `true`) makes `vite build` ship the overlay too, so reviewers can pin an element and hand out a `#bai=v3` link from a deployed bundle rather than only from their own dev server (FR-3880). The nightly deployment sets it in `amplify.yml`; release and self-hosted builds set nothing and are unchanged.

```bash
VITE_REVIEW_OVERLAY_BUILD=1 pnpm run build
```

The build emits the overlay client as one chunk at `/review-overlay.js` and injects it into `index.html`. Two dev-server facilities have no static equivalent, so a built overlay differs from a dev one in exactly two ways:

- **No `/__review/state`.** The build embeds the answer in the document instead, as `<script type="application/json" id="bai-review-state">`, with one extra field the endpoint never sends: `"host": "static"`. Blocks copied from such a build carry `pr=0` — a deployment is not a PR. (A fetch would not even have failed: Amplify rewrites every unknown path to `index.html` with a 200, so it would resolve to an HTML parse error on every boot.)
- **No react-grab.** The app imports it behind `process.env.NODE_ENV === 'development'`, so a bundle has no fiber walk: pins carry no ⚛️ source stack, and the overlay's own hover/click picker takes over — bound to the same ⌘⌃C, and bound immediately rather than after the 20 s it otherwise spends waiting for react-grab to register. The anchor itself (selector, testid landmark, fractional rect, tag, text, note) is pure DOM and is unaffected, so pinning and deep-linking work exactly as they do in dev.

## Barrel imports on the dev server (`VITE_BARREL_IMPORTS`)

**On by default.** The dev server serves `backend.ai-ui` from source and does not tree-shake, so `import { BAIFlex } from 'backend.ai-ui'` used to load every module the package's barrel re-exports. A dev-only plugin (`react/vite-plugins/barrel-imports.ts`) rewrites such imports, in the response only, into imports of the modules that declare each name; an import it cannot resolve is served unchanged. Source files and `vite build` are not affected.

To serve the barrel as written, for example to rule the plugin out while debugging, set it in `.env.development.local` or the shell before `pnpm run dev`:

```bash
VITE_BARREL_IMPORTS=off
```

## Product analytics (`domainConfig.analytics`)

Every build carries the PostHog analytics component (`react/src/components/ProductAnalytics.tsx`) and `posthog-js` as a lazily loaded chunk, but the browser requests it only when the signed-in domain's app config holds a PostHog project key and an `https:` API host. A superadmin writes them into that domain's `domainConfig` through the manager's app config API or CLI; no WebUI page edits them:

```json
{ "analytics": { "posthogKey": "<project API key>", "posthogHost": "https://posthog.example.com" } }
```

With either value missing, the chunk is never loaded, no request is sent, and screens before sign-in are never collected. A change applies at the next sign-in or page load. The SDK posts events to `posthogHost` and loads its replay and exception-capture scripts from it, so the CSP of a server whose domains set `analytics` must allow that host in `connect-src` (and in `script-src` unless the policy uses `'strict-dynamic'`). The Electron app reuses the web bundle and behaves the same. What is collected and what is stripped is in ADR 0039.

## CLI login (`/cli-login`)

`bai-agent login` (`packages/backend.ai-agent-cli`, the Backend.AI WebUI Agent CLI) hands the CLI the session this dev server is already logged in with, via the `/cli-login` page. The route is always mounted; it is not linked from any menu.

From anywhere inside this checkout:

```bash
pnpm --filter backend.ai-agent-cli build
node packages/backend.ai-agent-cli/dist/cli.js login --endpoint <manager url>
```

The CLI derives the WebUI origin from this checkout's branch the same way `scripts/dev.mjs` does (`fr-XXXX.localhost:1355`, honouring `PORTLESS_PORT`); pass `--webui <origin>` to override it. The browser POSTs the session to a loopback listener the CLI opened, so both must run on the same machine — over a tunnel or a shared dev-gw URL, use `bai-agent login --paste` instead. `packages/backend.ai-agent-cli/README.md` has the full flow.

## WebMCP smoke check (`scripts/webmcp-smoke.sh`)

Unless `config.toml` sets `enableWebMCP = false` under `[general]`, the WebUI registers WebMCP tools an agent in [agent-browser](https://agent-browser.dev) can call (ADR 0025; the agent-facing guide is `packages/backend.ai-agent-cli/skill/references/webui-browser.md`). The smoke script checks the app-shell tools against a running WebUI:

```bash
export AGENT_BROWSER_SESSION=webmcp-smoke
export AGENT_BROWSER_IGNORE_HTTPS_ERRORS=1   # Portless certificate
export AGENT_BROWSER_ARGS="--no-sandbox"     # only on Linux boxes whose Chrome needs it
bash scripts/webmcp-smoke.sh https://fr-XXXX.localhost:1355/            # session already logged in
bash scripts/webmcp-smoke.sh --auth bai-webui https://fr-XXXX.localhost:1355/   # log in from the auth vault first
```

It prints a PASS/FAIL/SKIP table and a `DIAGNOSIS` line, and its exit code tells the three "no tools" cases apart: `3` not logged in (the global tools register only after login), `4` `enableWebMCP` off, `5` a browser without WebMCP (an attached `--cdp` browser). `--help` lists the rest.

## Storybook

```bash
pnpm --filter backend.ai-ui run storybook
```

Runs behind Portless on a fixed internal port 6006. Open the printed `*.localhost:1355` URL.

## Checks before a PR

- Husky hooks: pre-commit runs lint-staged (`prettier --write` on the staged files only, no ESLint or type check); pre-push uploads Git LFS objects and refuses LFS-tracked files committed as raw bytes (`scripts/git-hooks/lfs-pre-push.sh`)
- Before a PR, commit and run `devflow verify`: ESLint and the changed tests on what the branch changed against `v2` (`.devflow.yaml`). Install it with `go install github.com/lablup/devflow/cmd/devflow@main`. It runs only the ESLint of changed files and the changed tests; `scripts/verify.sh` covers Relay, types, format and the other gates.

Run `bash scripts/verify.sh` from project root to check Relay, Lint, Format, and TypeScript (plus the Astryx, agent-CLI and terminology gates). Output ends with `=== ALL PASS ===` on success. Agents should use this script instead of running checks individually. Relay and the search index rebuild first; every other check is a parallel lane with its own log under `node_modules/.cache/verify/`, so a cold worktree finishes in ~10s and a warm checkout in ~6s. A passing lane prints its `>>` scope notes. Local verification runs only the lint of changed files and the related tests; check the full lint and tests in the PR CI results. CI lints the affected packages in full when a PR changes `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/eslint-config-bai/`, or the lint config in `react/` or a `packages/backend.ai-*` folder. For a PR that changes only the root `package.json`, run `pnpm -r lint:ci` once before pushing. Lint, Format and the Vitest lanes look only at what the branch changed relative to the comparison base, also when lint config or dependencies changed; `backend.ai-client` and `backend.ai-agent-cli` are linted whole, only when either changed. The base is chosen automatically and printed: the merge-base with `origin/main` or `origin/v2`, whichever leaves fewer commits on HEAD (a tie picks `origin/main`), or with the local `main` when neither exists; `VERIFY_BASE=<ref>` overrides it (a stack parent). Without a base, the Lint and Vitest lanes fail. Type checking covers everything: run it once, before the push; the commit hook has none. `VERIFY_TESTS=1` adds the Vitest suites CI runs, limited to tests that import a changed file (Vitest still runs a whole suite when a `package.json` or a vite/vitest config changed) — worth running when you touched code that has tests; `VERIFY_SERIAL=1` runs the lanes one at a time. The `Compat floor` lane is report-only: it runs `pnpm run dev-env compat` (the supported manager floor from the team dev catalog and the version gates at or below it, ADR 0011) with a 4 s timeout, skips when `~/.config/fw/dev-gw.json` is absent (CI), and never affects `=== ALL PASS ===`.

**The Astryx token gate is report-only in `verify.sh`**: it prints the counts and the undeclared usages but never affects `=== ALL PASS ===`, because it has pre-existing findings. The bar is **no new findings** — the list must not grow relative to `main`. After touching CSS, theme tokens, or any `var(--…)` — anywhere in the repository, `react/src` and `packages/backend.ai-ui/src` alike — run the full gate for the fix hints:

```bash
node scripts/migration-gates/astryx-token-gate.mjs --strict
```

It catches a failure mode nothing else reports: an **undeclared** `var(--name)` produces no compiler, lint or runtime error. With a fallback (`var(--radius-md, 6px)`) the literal wins forever and the token never participates in theming; without one the whole declaration is invalid at computed-value time. The declared set is not guessable — Astryx has no `--color-text-tertiary` (only the brand theme's custom vocabulary declares it), and `--color-text-error` exists only since Astryx 0.7.7 — so run the gate rather than assuming a name.

## Troubleshooting

- **Browser cannot reach `*.localhost`** — run `sudo pnpm exec portless hosts sync`. Safari requires this; Chrome and Firefox usually work without it.
- **Service-worker error like `Script .../sw.js load failed`** — fixed in this branch (`index.html` now skips SW registration on `*.localhost`). If you still see it, unregister the stale SW via DevTools → Application → Service Workers.
- **`already registered by a running process`** — Portless route from a previously killed dev server still exists. `dev.mjs` passes `--force` so this should self-heal; if not, run `pnpm exec portless proxy stop && pnpm exec portless proxy start -p 1355` once.
- **HTTPS request hangs / `HTTP 000`** — TLS cert generation can fail for very long hostnames. Either rename the branch to include `FR-XXXX`, or switch the daemon to HTTP with `pnpm exec portless proxy start -p 1355 --no-tls`.
- **Theme color not applied** — confirm `VITE_THEME_HEADER_COLOR` is set in `.env.development.local` or the shell, and restart `pnpm run dev`. Vite reads env at server start, so existing dev servers won't pick up changes until restarted.
- **Watchers seem stuck** — all three dev children (tsc, Relay watch, CRA) run under `concurrently` with `--kill-others`; Ctrl+C tears them down together.

## Commands reference

| Command                                                      | Description                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------- |
| `pnpm run dev`                                               | TypeScript watch + Relay watch + CRA dev server, all under Portless |
| `PORT=9081 pnpm run dev`                                     | Same, but pin CRA to port 9081                                      |
| `pnpm run wsproxy`                                           | WebSocket proxy on fixed port 5050 (not wrapped by Portless)        |
| `pnpm --filter backend.ai-ui run storybook`                  | Storybook under Portless                                            |
| `pnpm exec portless list`                                    | Show active Portless routes                                         |
| `pnpm exec portless proxy stop` / `start -p 1355 [--no-tls]` | Daemon control (project-local binary)                               |
| `pnpm run dev-env list` / `use <server> [account]`           | Pick a dev API server and test account from the board catalog       |
