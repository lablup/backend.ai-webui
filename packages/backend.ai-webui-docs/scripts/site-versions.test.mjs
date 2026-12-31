// Unit tests for site-versions.mjs (`pnpm run test:scripts`).

import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import {
  assetExists,
  describeSite,
  findDrift,
  groupStableTags,
  hashDocsDependencies,
  hashInputs,
  readDrift,
  resolveVersions,
  SITE_INPUTS,
} from "./site-versions.mjs";

const next = { label: "next", source: { kind: "workspace" } };
const minor = (label, extra = {}) => ({
  label,
  source: { kind: "archive-branch", ref: `docs-archive/${label}` },
  ...extra,
});
const LISTED = [next, minor("26.9", { latest: true }), minor("26.4")];
const latestOf = async (listed, tags, archives) =>
  (await resolveVersions(listed, remote({ tags, archives })))
    .filter((v) => v.latest)
    .map((v) => v.label);
const remote = ({ tags, archives = ["26.4", "26.9"], unreleased = [] }) => ({
  tags,
  archives: new Map(archives.map((label) => [label, `sha-${label}`])),
  isReleased: async (tag) => !unreleased.includes(tag),
});

test("orders patches by number and ignores prerelease and suffixed tags", () => {
  const tags = ["v26.9.2", "v26.9.10", "v26.9.11-rc.1", "v26.4.3+0915", "docs"];
  assert.deepEqual([...groupStableTags(tags)], [["26.9", ["v26.9.10", "v26.9.2"]]]);
});

test("moves each listed minor to its newest release", async () => {
  const resolved = await resolveVersions(
    LISTED,
    remote({ tags: ["v26.9.0", "v26.9.10", "v26.4.10"] }),
  );
  assert.deepEqual(resolved, [
    next,
    minor("26.9", { latest: true, pdfTag: "v26.9.10" }),
    minor("26.4", { pdfTag: "v26.4.10" }),
  ]);
});

test("keeps the previous release until the new one is published", async () => {
  const resolved = await resolveVersions(
    LISTED,
    remote({
      tags: ["v26.9.0", "v26.9.1", "v26.9.2"],
      unreleased: ["v26.9.1", "v26.9.2"],
    }),
  );
  assert.equal(resolved[1].pdfTag, "v26.9.0");
  assert.equal("pdfTag" in resolved[2], false);
});

test("fails instead of going back a release when the release check cannot answer", async () => {
  const answers = { "v26.9.1": 503, "v26.9.0": 302 };
  const fetch = async (url) => {
    if (url === "v26.4.1") throw new Error("socket hang up");
    return { status: answers[url] };
  };
  const isReleased = (tag) => assetExists(tag, { fetch, retryMs: 0 });
  for (const [tags, reason] of [
    [["v26.9.0", "v26.9.1"], /v26\.9\.1: HTTP 503/],
    [["v26.4.1"], /v26\.4\.1: socket hang up/],
  ]) {
    await assert.rejects(resolveVersions(LISTED, { ...remote({ tags }), isReleased }), reason);
  }
});

test("asks again after a failed answer, and only a 404 means the asset is missing", async () => {
  const replies = [500, 302];
  const flaky = async () => ({ status: replies.shift() });
  assert.equal(await assetExists("flaky", { fetch: flaky, retryMs: 0 }), true);
  let calls = 0;
  const missing = async () => ({ status: (calls++, 404) });
  assert.equal(await assetExists("missing", { fetch: missing, retryMs: 0 }), false);
  assert.equal(calls, 1);
});

test("adds newer minors below next, newest first, and moves latest", async () => {
  const resolved = await resolveVersions(
    LISTED,
    remote({
      tags: ["v26.9.0", "v26.10.0", "v26.11.0"],
      archives: ["26.4", "26.9", "26.10", "26.11"],
    }),
  );
  assert.deepEqual(
    resolved.map((v) => [v.label, v.latest, v.pdfTag]),
    [
      ["next", undefined, undefined],
      ["26.11", true, "v26.11.0"],
      ["26.10", undefined, "v26.10.0"],
      ["26.9", undefined, "v26.9.0"],
      ["26.4", undefined, undefined],
    ],
  );
});

test("adds no minor without a stable tag, without an archive, or older than the list", async () => {
  const resolved = await resolveVersions(
    LISTED,
    remote({
      tags: ["v26.5.0", "v26.9.0", "v26.10.0-rc.1", "v26.11.0"],
      archives: ["26.4", "26.5", "26.9", "26.10"],
    }),
  );
  assert.deepEqual(resolved.map((v) => v.label), ["next", "26.9", "26.4"]);
  assert.equal(resolved[1].latest, true);
});

const WITH_26_10 = [next, minor("26.10", { latest: true }), minor("26.9")];
const TAGS = ["v26.9.10", "v26.10.9"];
const ARCHIVES = ["26.9", "26.10"];

test("latest stays on 26.10 when 26.9.11 is released after it", async () => {
  const tags = [...TAGS, "v26.10.10", "v26.9.11"];
  const resolved = await resolveVersions(WITH_26_10, remote({ tags, archives: ARCHIVES }));
  assert.deepEqual(resolved.slice(1), [
    minor("26.10", { latest: true, pdfTag: "v26.10.10" }),
    minor("26.9", { pdfTag: "v26.9.11" }),
  ]);
});

test("latest ignores a prerelease of a newer minor", async () => {
  for (const tag of ["v26.11.0-alpha.1", "v26.11.0-beta.1", "v26.11.0-rc.1"]) {
    const archives = [...ARCHIVES, "26.11"];
    assert.deepEqual(await latestOf(WITH_26_10, [...TAGS, tag], archives), ["26.10"]);
  }
});

test("a stable tag without a published release adds nothing and moves nothing", async () => {
  const resolved = await resolveVersions(
    WITH_26_10,
    remote({
      tags: [...TAGS, "v26.11.0"],
      archives: [...ARCHIVES, "26.11"],
      unreleased: ["v26.11.0"],
    }),
  );
  assert.deepEqual(resolved.map((v) => [v.label, v.latest]), [
    ["next", undefined],
    ["26.10", true],
    ["26.9", undefined],
  ]);
});

test("latest moves to a newer minor or major on its stable release", async () => {
  const archives = [...ARCHIVES, "26.11", "27.1"];
  assert.deepEqual(await latestOf(WITH_26_10, [...TAGS, "v26.11.0"], archives), ["26.11"]);
  assert.deepEqual(
    await latestOf(WITH_26_10, [...TAGS, "v27.1.0", "v26.11.0"], archives),
    ["27.1"],
  );
});

test("latest waits for the archive branch, for new and for listed minors", async () => {
  const tags = [...TAGS, "v26.11.0"];
  assert.deepEqual(await latestOf(WITH_26_10, tags, ARCHIVES), ["26.10"]);
  assert.deepEqual(await latestOf(WITH_26_10, tags, ["26.9"]), ["26.9"]);
  const resolved = await resolveVersions(WITH_26_10, remote({ tags, archives: ["26.9"] }));
  assert.deepEqual(resolved.map((v) => v.label), ["next", "26.9"]);
});

test("the highest release wins over a stale latest: true in the committed list", async () => {
  const stale = [next, minor("26.10"), minor("26.9", { latest: true })];
  assert.deepEqual(await latestOf(stale, TAGS, ARCHIVES), ["26.10"]);
});

test("fails when no minor can be latest", async () => {
  await assert.rejects(latestOf(WITH_26_10, ["v26.10.0-rc.1"], ARCHIVES), /no minor has a published release/);
});

test("reports every difference between the site and the repository", () => {
  const inputs = { docs: "d1", toolkit: "t1" };
  const archives = new Map([["26.9", "a1"], ["26.4", "a2"]]);
  const expected = describeSite(LISTED, archives, inputs);
  assert.deepEqual(findDrift(expected, { startedAt: "x", ...expected }), []);
  assert.equal(findDrift(expected, null).length, 1);

  const old = describeSite(
    [next, minor("26.9", { latest: true, pdfTag: "v26.9.0" })],
    new Map([["26.9", "a0"]]),
    { docs: "d0" },
  );
  assert.deepEqual(findDrift(expected, old), [
    "docs on main: site has d0, expected d1",
    "toolkit on main: site has undefined, expected t1",
    "version list: site has next, 26.9, expected next, 26.9, 26.4",
    "26.9 pdfTag: site has v26.9.0, expected null",
    "26.9 archive: site has a0, expected a1",
  ]);
});

test("next is never latest, even when it is committed so", async () => {
  const listed = [{ ...next, latest: true }, minor("26.9"), minor("26.4")];
  assert.deepEqual(await latestOf(listed, TAGS, ARCHIVES.filter((a) => a !== "26.10")), ["26.9"]);
});

const state = (docs) => ({ inputs: { docs }, versions: [] });
/** Answers each call with the next item, then with the last one again. */
const answers = (...items) => async () => {
  const item = items.length > 1 ? items.shift() : items[0];
  if (item instanceof Error) throw item;
  return item;
};

test("a failed reading is read again, and fails the check only at the end", async () => {
  const outage = new Error("HTTP 503");
  const read = (readPublished, waitMs) =>
    readDrift({ readExpected: answers(state("a")), readPublished, waitMs, pollMs: 1 });
  assert.deepEqual(await read(answers(outage, outage, state("a"))), []);
  assert.equal((await read(answers(outage, state("old")))).length, 1);
  assert.deepEqual(await read(answers(state("old"), outage, state("a")), 5_000), []);
  await assert.rejects(read(answers(outage)), /HTTP 503/);
  await assert.rejects(read(answers(outage), 20), /HTTP 503/);
});

test("a push during the wait does not fail a site that caught up", async () => {
  const drift = await readDrift({
    readExpected: answers(state("a"), state("b")),
    readPublished: answers(state("old"), state("a")),
    waitMs: 5_000,
    pollMs: 1,
  });
  assert.deepEqual(drift, []);
});

test("a push that changes the site ends the wait, so that its own run can start", async () => {
  // The build of "a" failed, or built a commit between two readings.
  for (const published of ["old", "between"]) {
    const drift = await readDrift({
      readExpected: answers(state("a"), state("a"), state("b")),
      readPublished: answers(state("old"), state(published)),
      waitFor: hashInputs(state("a")),
      handoverMs: 10,
      waitMs: 5_000,
      pollMs: 1,
    });
    assert.deepEqual(drift, []);
  }
});

test("a push between the check and the wait ends the wait too", async () => {
  const drift = await readDrift({
    readExpected: answers(state("b")),
    readPublished: answers(state("a")),
    waitFor: hashInputs(state("a")),
    handoverMs: 10,
    waitMs: 5_000,
    pollMs: 1,
  });
  assert.deepEqual(drift, []);
});

test("a push during a healthy build does not end the wait before the build is over", async () => {
  let readings = 0;
  const drift = await readDrift({
    readExpected: answers(state("a"), state("b")),
    readPublished: async () => (readings++, state(readings < 5 ? "old" : "b")),
    waitFor: hashInputs(state("a")),
    waitMs: 5_000,
    pollMs: 1,
  });
  assert.deepEqual(drift, []);
  assert.equal(readings, 5);
});

test("a new archive or release does not end the wait", async () => {
  const drift = await readDrift({
    readExpected: answers(state("a"), { ...state("a"), versions: [{ label: "26.11" }] }),
    readPublished: answers(state("old")),
    waitFor: hashInputs(state("a")),
    handoverMs: 10,
    waitMs: 20,
    pollMs: 1,
  });
  assert.notDeepEqual(drift, []);
});

test("reports the drift when the wait ends", async () => {
  const drift = await readDrift({
    readExpected: answers(state("a")),
    readPublished: answers(state("old")),
    waitMs: 20,
    pollMs: 1,
  });
  assert.deepEqual(drift, ["docs on main: site has old, expected a"]);
});

const ROOT = new URL("../../../", import.meta.url);
const readRoot = (path) => readFileSync(new URL(path, ROOT), "utf8");
const readConfig = () => parse(readRoot("packages/backend.ai-webui-docs/docs-toolkit.config.yaml"));

test("docs-site-sync.yml runs on a push to exactly the files the comparison reads", () => {
  const { push } = parse(readRoot(".github/workflows/docs-site-sync.yml")).on;
  assert.deepEqual(push.branches, ["main"]);
  const paths = push.paths.map((path) => path.replace(/\/\*\*$/, ""));
  assert.deepEqual(paths, [...SITE_INPUTS, "package.json", "pnpm-lock.yaml"]);
  for (const path of push.paths) {
    const isDirectory = statSync(new URL(path.replace("/**", ""), ROOT)).isDirectory();
    assert.equal(path.endsWith("/**"), isDirectory, path);
  }
});

test("the files the config names outside the package are compared", () => {
  const { branding, versionSource } = readConfig();
  for (const path of [branding.logoLight, branding.logoDark]) {
    assert.ok(SITE_INPUTS.includes(path.replace("../../", "")), path);
  }
  assert.equal(versionSource, "../../package.json");
});

const DOCS = "packages/backend.ai-webui-docs";
const TOOLKIT = "packages/backend.ai-docs-toolkit";
const lockfile = ({ marked = "12.0.2", deep = "1.0.0", other = "1.0.0", shared = "1.0.0" } = {}) =>
  stringify({
    importers: {
      [DOCS]: { devDependencies: { "backend.ai-docs-toolkit": { version: "link:../toolkit" } } },
      [TOOLKIT]: {
        dependencies: { marked: { version: marked }, native: { version: "typescript@7.0.2" } },
      },
      react: { dependencies: { other: { version: other } } },
    },
    packages: {},
    snapshots: {
      [`marked@${marked}`]: { dependencies: { deep } },
      [`deep@${deep}`]: { optionalDependencies: { marked }, dependencies: { shared } },
      "typescript@7.0.2": { dependencies: { a: "shared@1.0.0", b: "shared@2.0.0" } },
      "shared@1.0.0": {},
      "shared@2.0.0": {},
      [`other@${other}`]: {},
    },
  });

test("only the packages the docs install change the dependency hash", () => {
  const hash = hashDocsDependencies(lockfile());
  assert.equal(hashDocsDependencies(lockfile({ other: "2.0.0" })), hash);
  assert.notEqual(hashDocsDependencies(lockfile({ marked: "12.0.3" })), hash);
  assert.notEqual(hashDocsDependencies(lockfile({ deep: "1.0.1" })), hash);
  // `deep` moves to a version of `shared` that is already installed for another package.
  assert.notEqual(hashDocsDependencies(lockfile({ shared: "2.0.0" })), hash);
  assert.match(hashDocsDependencies(readRoot("pnpm-lock.yaml")), /^[0-9a-f]{64}$/);
});

test("a dependency the lockfile does not describe is an error", () => {
  const broken = lockfile().replace("deep@1.0.0", "deep@9.9.9");
  assert.throws(() => hashDocsDependencies(broken), /no entry for deep@1\.0\.0/);
});

test("a site that is current already waits for the requested build", async () => {
  const startedAfter = "2026-12-24T03:18:40Z";
  const site = (startedAt) => ({ ...state("a"), startedAt });
  const read = (readPublished, waitMs) =>
    readDrift({ readExpected: answers(state("a")), readPublished, startedAfter, waitMs, pollMs: 1 });
  const before = site("2026-12-24T03:18:39.900Z");
  assert.deepEqual(await read(answers(before, site("2026-12-24T03:20:00.000Z")), 5_000), []);
  for (const old of [before, state("a"), site("unknown")]) {
    const drift = await read(answers(old), 20);
    assert.equal(drift.length, 1);
    assert.match(drift[0], /^build: /);
  }
});

const SYNC = parse(readRoot(".github/workflows/docs-site-sync.yml")).jobs["docs-site-sync"];
/** The value of a workflow `if:`. These expressions mean the same in JavaScript. */
const holds = (condition, { github, steps }) =>
  new Function("github", "steps", "contains", `return ${condition.slice(3, -2)}`)(
    github,
    steps,
    (text, part) => text.includes(part),
  );
const step = (id) => SYNC.steps.find((s) => s.id === id);

test("a build is requested after every stable release, and otherwise only for a difference", () => {
  const packageRun = (head_branch, event = "release", conclusion = "success") => ({
    event_name: "workflow_run",
    event: { workflow_run: { event, head_branch, conclusion } },
  });
  const requests = (github, stale) =>
    holds(SYNC.if, { github }) &&
    holds(step("request").if, { github, steps: { check: { outputs: { stale } } } });

  for (const stale of ["true", "false"]) {
    assert.equal(requests(packageRun("v26.10.5"), stale), true);
    assert.equal(requests(packageRun("v26.10.5", "release", "failure"), stale), true);
    assert.equal(requests(packageRun("v26.10.0-rc.2"), stale), false);
    assert.equal(requests(packageRun("v26.11.0-alpha.1"), stale), false);
    assert.equal(requests(packageRun("main", "workflow_dispatch"), stale), false);
    for (const event_name of ["push", "schedule", "workflow_dispatch"]) {
      assert.equal(requests({ event_name }, stale), stale === "true");
    }
  }
});

test("a pending release run is replaced only by a newer release", () => {
  const group = (event_name) =>
    SYNC.concurrency.group.replace(/\$\{\{.*\}\}/, (part) => holds(part, { github: { event_name } }));
  assert.equal(group("workflow_run"), "docs-site-sync-release");
  for (const event_name of ["push", "schedule", "workflow_dispatch"]) {
    assert.equal(group(event_name), "docs-site-sync");
  }
});

test("the workflow waits for the build only after its request was sent", () => {
  const wait = SYNC.steps.at(-1);
  assert.match(wait.run, /site-versions\.mjs wait 30 "\$INPUTS" "\$REQUESTED_AT"$/);
  assert.equal(wait.env.INPUTS, "${{ steps.check.outputs.inputs }}");
  assert.equal(wait.env.REQUESTED_AT, "${{ steps.request.outputs.at }}");
  assert.equal(holds(wait.if, { steps: { request: { outcome: "success" } } }), true);
  assert.equal(holds(wait.if, { steps: { request: { outcome: "skipped" } } }), false);
  assert.ok(SYNC["timeout-minutes"] > 30);
});

test("the committed config has the fields the script reads", () => {
  const config = readConfig();
  assert.match(config.og.baseUrl, /^https:/);
  const latest = config.versions.filter((v) => v.latest).map((v) => v.label);
  assert.equal(latest.length, 1);
  assert.notEqual(latest[0], "next");
  for (const { label, source, pdfTag } of config.versions) {
    if (label !== "next") assert.equal(source.ref, `docs-archive/${label}`);
    assert.equal(pdfTag, undefined, "pdfTag is resolved at build time");
  }
});
