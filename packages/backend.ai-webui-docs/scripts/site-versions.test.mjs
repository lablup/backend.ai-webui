// Unit tests for site-versions.mjs (`pnpm run test:scripts`).

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import {
  assetExists,
  describeSite,
  findDrift,
  findPdfs,
  groupStableTags,
  readDrift,
  resolveVersions,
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
const remote = ({ tags, archives = ["26.4", "26.9"], withoutPdfs = [], partialPdfs = [] }) => ({
  tags,
  archives: new Map(archives.map((label) => [label, `sha-${label}`])),
  findPdfs: async (tag) =>
    withoutPdfs.includes(tag) ? "none" : partialPdfs.includes(tag) ? "some" : "all",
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

test("keeps the previous release until the PDFs of the new one exist", async () => {
  const resolved = await resolveVersions(
    LISTED,
    remote({
      tags: ["v26.9.0", "v26.9.1", "v26.9.2"],
      withoutPdfs: ["v26.9.2"],
      partialPdfs: ["v26.9.1"],
    }),
  );
  assert.equal(resolved[1].pdfTag, "v26.9.0");
  assert.equal("pdfTag" in resolved[2], false);
});

test("fails instead of going back a release when the PDF check cannot answer", async () => {
  const answers = { "v26.9.1": 503, "v26.9.0": 302 };
  const fetch = async (url) => {
    if (url === "v26.4.1") throw new Error("socket hang up");
    return { status: answers[url] };
  };
  const findPdfs = async (tag) =>
    (await assetExists(tag, { fetch, retryMs: 0 })) ? "all" : "none";
  for (const [tags, reason] of [
    [["v26.9.0", "v26.9.1"], /v26\.9\.1: HTTP 503/],
    [["v26.4.1"], /v26\.4\.1: socket hang up/],
  ]) {
    await assert.rejects(resolveVersions(LISTED, { ...remote({ tags }), findPdfs }), reason);
  }
});

test("asks again after a failed answer, and only a 404 means the PDF is missing", async () => {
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
      partialPdfs: ["v26.11.0"],
    }),
  );
  assert.deepEqual(
    resolved.map((v) => [v.label, v.latest, v.pdfTag]),
    [
      ["next", undefined, undefined],
      ["26.11", true, undefined],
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
      withoutPdfs: ["v26.11.0"],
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
  const trees = { docs: "d1", toolkit: "t1" };
  const archives = new Map([["26.9", "a1"], ["26.4", "a2"]]);
  const expected = describeSite(LISTED, archives, trees);
  assert.deepEqual(findDrift(expected, { builtAt: "x", ...expected }), []);
  assert.equal(findDrift(expected, null).length, 1);

  const old = describeSite(
    [next, minor("26.9", { latest: true, pdfTag: "v26.9.0" })],
    new Map([["26.9", "a0"]]),
    { ...trees, docs: "d0" },
  );
  assert.deepEqual(findDrift(expected, old), [
    "docs on main: site has d0, expected d1",
    "version list: site has next, 26.9, expected next, 26.9, 26.4",
    "26.9 pdfTag: site has v26.9.0, expected null",
    "26.9 archive: site has a0, expected a1",
  ]);
});

test("next is never latest, even when it is committed so", async () => {
  const listed = [{ ...next, latest: true }, minor("26.9"), minor("26.4")];
  assert.deepEqual(await latestOf(listed, TAGS, ARCHIVES.filter((a) => a !== "26.10")), ["26.9"]);
});

test("a release needs PDFs only in the languages it was built in", async () => {
  const exists = async (url) => /_(en|ko)\.pdf$/.test(url);
  assert.equal(await findPdfs("v26.9.0", ["en", "ko"], exists), "all");
  assert.equal(await findPdfs("v26.9.0", ["en", "ko", "zh"], exists), "some");
  assert.equal(await findPdfs("v26.9.0", ["zh"], exists), "none");
});

const state = (docs) => ({ trees: { docs }, versions: [] });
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

test("reports the drift when the wait ends", async () => {
  const drift = await readDrift({
    readExpected: answers(state("a")),
    readPublished: answers(state("old")),
    waitMs: 20,
    pollMs: 1,
  });
  assert.deepEqual(drift, ["docs on main: site has old, expected a"]);
});

test("the committed config has the fields the script reads", () => {
  const url = new URL("../docs-toolkit.config.yaml", import.meta.url);
  const config = parse(readFileSync(url, "utf8"));
  assert.match(config.og.baseUrl, /^https:/);
  const latest = config.versions.filter((v) => v.latest).map((v) => v.label);
  assert.equal(latest.length, 1);
  assert.notEqual(latest[0], "next");
  for (const { label, source, pdfTag } of config.versions) {
    if (label !== "next") assert.equal(source.ref, `docs-archive/${label}`);
    assert.equal(pdfTag, undefined, "pdfTag is resolved at build time");
  }
});
