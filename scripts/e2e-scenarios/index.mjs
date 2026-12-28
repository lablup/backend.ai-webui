#!/usr/bin/env node
/**
 * The e2e scenarios, collected from the test tags of `e2e/` (ADR 0071, rules in
 * e2e/README.md).
 *
 *   pnpm run e2e:scenarios list [--json]   # every scenario, sorted by name
 *   pnpm run e2e:scenarios check           # exit 1 when the tags break a rule
 *
 * Playwright only lists the tests: no server or env file is needed.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const EXCLUSIONS_FILE = "e2e/scenario-exclusions.json";

const NAME_RE = /^[a-z0-9-]+\.[a-z0-9-]+$/;
/** The only files that hold scenarios. */
const SCENARIO_FILE_RE = /\.scenario\.spec\.ts$/;

/** Route elements that only move an old or bare address to another route. */
const REDIRECT_COMPONENTS = new Set([
  "AdminRedirect",
  "AdminSharedPageRedirect",
  "DefaultMenuRedirect",
  "ProjectScopedRedirect",
  "ProjectStartRedirect",
  "RootRedirect",
  "ScopeIndexRedirect",
  "UserSettingsRouteRedirect",
  "WebUINavigate",
]);

/**
 * Paths that show a screen: every leaf route that renders something other than
 * a redirect. `*` is the 404 catch-all of a subtree, not a screen.
 */
export function screenRoutes(routeObjects) {
  const paths = routeObjects
    .filter(
      (r) =>
        !r.hasChildren &&
        !r.path.includes("*") &&
        r.renders.some((name) => !REDIRECT_COMPONENTS.has(name)),
    )
    .map((r) => r.path);
  return [...new Set(paths)].sort();
}

/** One record per test of `playwright test --list --reporter=json`. */
export function fromPlaywright(report) {
  const tests = [];
  const visit = (suite) => {
    for (const spec of suite.specs ?? []) {
      const annotations = spec.tests[0]?.annotations ?? [];
      const of = (type) => annotations.filter((a) => a.type === type);
      const fixme = of("fixme");
      // A bare `skip` is what `test.skip(title)` and a skipped group leave, so
      // the test never runs; a conditional `test.skip(cond, reason)` carries
      // only its reason.
      const skipped = of("skip").some((a) => !a.description);
      tests.push({
        file: `e2e/${spec.file}`,
        line: spec.line,
        title: spec.title,
        tags: spec.tags,
        routes: of("route")
          .map((a) => a.description ?? "")
          .filter(Boolean),
        pending: fixme.length > 0 || skipped,
        reason: [...fixme, ...(skipped ? of("skip") : [])].find(
          (a) => a.description,
        )?.description,
      });
    }
    for (const child of suite.suites ?? []) visit(child);
  };
  for (const suite of report.suites) visit(suite);
  return tests;
}

const scenarioNames = (test) =>
  test.tags.filter((t) => t.startsWith("sc:")).map((t) => t.slice(3));

const unique = (values) => [...new Set(values)];

/** Scenarios sorted by name; tests of one name are merged into one entry. */
export function groupScenarios(tests, normalize = (r) => r) {
  const byName = new Map();
  for (const test of tests.filter((t) => SCENARIO_FILE_RE.test(t.file)))
    for (const name of unique(scenarioNames(test))) {
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(test);
    }

  return [...byName.keys()].sort().map((name) => {
    const group = byName
      .get(name)
      .toSorted(
        (a, b) => a.file.localeCompare(b.file, "en") || a.line - b.line,
      );
    const running = group.filter((t) => !t.pending);
    const status = !running.length
      ? "pending"
      : running.every((t) => t.tags.includes("mock"))
        ? "mock"
        : "test";
    return {
      name,
      description: unique(group.map((t) => t.title)).join("; "),
      routes: unique(group.flatMap((t) => t.routes).map(normalize)).sort(),
      tests: group.map(({ file, line }) => ({ file, line })),
      status,
      ...(status === "pending" && {
        reason: unique(group.map((t) => t.reason).filter(Boolean)).join("; "),
      }),
    };
  });
}

/**
 * Every broken rule as a line of text. `routes` are the screen routes,
 * `exclusions` the entries of the exclusion file.
 */
export function findProblems(tests, routes, exclusions, normalize = (r) => r) {
  const problems = [];
  const known = new Set(routes);
  const covered = new Set();
  const pendingNames = new Set();
  const runningNames = new Set();

  for (const test of tests) {
    const names = scenarioNames(test);
    const tagged = test.tags.includes("scenario");
    const at = `${test.file}:${test.line} "${test.title}"`;
    if (!SCENARIO_FILE_RE.test(test.file)) {
      if (tagged || names.length)
        problems.push(`file: scenario tag outside *.scenario.spec.ts (${at})`);
      continue;
    }
    if (!tagged && !names.length) {
      problems.push(`file: test without scenario tags (${at})`);
      continue;
    }

    for (const name of names)
      if (!NAME_RE.test(name))
        problems.push(`name: "${name}" is not <feature>.<action> (${at})`);
    if (!tagged) problems.push(`tags: sc: without scenario (${at})`);
    if (!names.length) problems.push(`tags: scenario without sc: (${at})`);

    if (!test.routes.length) problems.push(`route: none declared (${at})`);
    for (const route of test.routes) {
      if (known.has(normalize(route))) covered.add(normalize(route));
      else problems.push(`route: "${route}" is not in routes.tsx (${at})`);
    }

    if (test.pending && !test.reason?.trim())
      problems.push(`pending: no reason (${at})`);
    for (const name of names)
      (test.pending ? pendingNames : runningNames).add(name);
  }

  for (const name of [...pendingNames].sort())
    if (runningNames.has(name))
      problems.push(`pending: "${name}" also has a test that runs`);

  const excluded = new Set();
  for (const entry of exclusions) {
    const { reason } = entry;
    const route = normalize(entry.route);
    excluded.add(route);
    if (!reason?.trim()) problems.push(`exclusion: "${route}" has no reason`);
    if (!known.has(route))
      problems.push(`exclusion: "${route}" is not a screen route`);
    else if (covered.has(route))
      problems.push(`exclusion: "${route}" has a scenario now`);
  }

  for (const route of routes)
    if (!covered.has(route) && !excluded.has(route))
      problems.push(`uncovered route: ${route}`);

  return problems;
}

const cell = (text) => String(text).replaceAll("|", "\\|");

export function toMarkdown(scenarios) {
  const rows = scenarios.map((s) =>
    [
      `\`${s.name}\``,
      cell(s.description),
      s.routes.map((r) => `\`${r}\``).join("<br>"),
      s.tests.map((t) => `${t.file}:${t.line}`).join("<br>"),
      s.reason ? `${s.status}: ${cell(s.reason)}` : s.status,
    ].join(" | "),
  );
  return [
    "| Name | Description | Routes | Test | Status |",
    "|---|---|---|---|---|",
    ...rows.map((row) => `| ${row} |`),
  ].join("\n");
}

/** Every test Playwright lists, whatever the shell selects. */
function collectTests() {
  const env = { ...process.env };
  // A part or env file picked in the shell would narrow the list, and the
  // Playwright variables would send the report to a file.
  for (const name of [
    "E2E_PART",
    "E2E_ENV_FILE",
    "PLAYWRIGHT_JSON_OUTPUT_DIR",
    "PLAYWRIGHT_JSON_OUTPUT_FILE",
    "PLAYWRIGHT_JSON_OUTPUT_NAME",
  ])
    delete env[name];
  const run = spawnSync(
    path.join(ROOT, "node_modules/.bin/playwright"),
    ["test", "--list", "--reporter=json"],
    { cwd: ROOT, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (run.error || run.status !== 0)
    throw new Error(
      `playwright test --list failed (exit ${run.status}):\n` +
        `${run.error?.message ?? run.stderr}\n${run.stdout?.slice(-4000) ?? ""}`,
    );
  return fromPlaywright(JSON.parse(run.stdout));
}

const routeHelpers = () => import("../../react/scripts/build-search-index.mjs");

async function main([command, ...flags]) {
  if (command === "list") {
    const { stripOptionalParams } = await routeHelpers();
    const scenarios = groupScenarios(collectTests(), stripOptionalParams);
    console.log(
      flags.includes("--json")
        ? JSON.stringify(scenarios, null, 2)
        : toMarkdown(scenarios),
    );
    return 0;
  }
  if (command === "check") {
    const { parseRoutes, stripOptionalParams } = await routeHelpers();
    const routeObjects = [];
    parseRoutes({ onRoute: (route) => routeObjects.push(route) });
    const problems = findProblems(
      collectTests(),
      screenRoutes(routeObjects),
      JSON.parse(fs.readFileSync(path.join(ROOT, EXCLUSIONS_FILE), "utf8")),
      stripOptionalParams,
    );
    for (const problem of problems) console.log(problem);
    if (problems.some((p) => p.startsWith("uncovered route:")))
      console.log(
        "For an uncovered route, add a scenario (e2e/README.md, Scenarios), or " +
          `list it with a reason in ${EXCLUSIONS_FILE} if it needs none.`,
      );
    console.log(
      problems.length ? `${problems.length} problem(s)` : "scenarios ok",
    );
    return problems.length ? 1 : 0;
  }
  console.error("usage: e2e:scenarios list [--json] | check");
  return 2;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = await main(process.argv.slice(2));
}
