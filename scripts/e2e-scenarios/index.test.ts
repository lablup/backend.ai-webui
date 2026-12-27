import { describe, expect, it } from "vitest";
import {
  findProblems,
  fromPlaywright,
  groupScenarios,
  screenRoutes,
  toMarkdown,
} from "./index.mjs";

const DATA = "/project/:projectName/data";

const test = (over: Record<string, unknown> = {}) => ({
  file: "e2e/project/data/a.scenario.spec.ts",
  line: 3,
  title: "creates a folder",
  tags: ["scenario", "sc:data.create"],
  routes: [DATA],
  pending: false,
  reason: undefined as string | undefined,
  ...over,
});

const problemsOf = (
  tests: ReturnType<typeof test>[],
  exclusions: { route: string; reason: string }[] = [],
  routes = [DATA],
) => findProblems(tests, routes, exclusions);

describe("findProblems", () => {
  it("accepts a tagged test on a known route", () => {
    expect(problemsOf([test()])).toEqual([]);
  });

  it("rejects a name that is not <feature>.<action>", () => {
    for (const name of ["data", "Data.create", "data.create.now"])
      expect(
        problemsOf([test({ tags: ["scenario", `sc:${name}`] })]),
      ).toContainEqual(expect.stringContaining(`name: "${name}"`));
  });

  it("keeps scenarios in *.scenario.spec.ts files", () => {
    expect(problemsOf([test({ file: "e2e/a.spec.ts" })])).toEqual([
      expect.stringContaining("scenario tag outside"),
      `uncovered route: ${DATA}`,
    ]);
    expect(problemsOf([test({ tags: ["functional"] })])).toContainEqual(
      expect.stringContaining("test without scenario tags"),
    );
    expect(
      problemsOf([test({ file: "e2e/a.spec.ts", tags: [] }), test()]),
    ).toEqual([]);
    expect(groupScenarios([test({ file: "e2e/a.spec.ts" })])).toEqual([]);
  });

  it("requires scenario and sc: together", () => {
    expect(problemsOf([test({ tags: ["sc:data.create"] })])).toContainEqual(
      expect.stringContaining("sc: without scenario"),
    );
    expect(problemsOf([test({ tags: ["scenario"] })])).toContainEqual(
      expect.stringContaining("scenario without sc:"),
    );
  });

  it("requires a route that routes.tsx has", () => {
    expect(problemsOf([test({ routes: [] })])).toContainEqual(
      expect.stringContaining("route: none declared"),
    );
    expect(problemsOf([test({ routes: ["/nowhere"] })])).toContainEqual(
      expect.stringContaining('"/nowhere" is not in routes.tsx'),
    );
  });

  it("requires a reason for a pending scenario", () => {
    expect(problemsOf([test({ pending: true })])).toContainEqual(
      expect.stringContaining("pending: no reason"),
    );
    expect(problemsOf([test({ pending: true, reason: "no server" })])).toEqual(
      [],
    );
  });

  it("rejects a name that is pending and also runs", () => {
    expect(
      problemsOf([test(), test({ pending: true, reason: "later" })]),
    ).toContainEqual('pending: "data.create" also has a test that runs');
  });

  it("reports a route with neither a scenario nor an exclusion", () => {
    expect(problemsOf([], [], [DATA, "/error"])).toEqual([
      `uncovered route: ${DATA}`,
      "uncovered route: /error",
    ]);
    expect(problemsOf([], [{ route: DATA, reason: "probe" }])).toEqual([]);
  });

  it("rejects a stale or unexplained exclusion", () => {
    expect(problemsOf([], [{ route: DATA, reason: " " }])).toEqual([
      `exclusion: "${DATA}" has no reason`,
    ]);
    expect(problemsOf([test()], [{ route: "/gone", reason: "x" }])).toEqual([
      'exclusion: "/gone" is not a screen route',
    ]);
    expect(problemsOf([test()], [{ route: DATA, reason: "x" }])).toEqual([
      `exclusion: "${DATA}" has a scenario now`,
    ]);
  });
});

describe("optional route params", () => {
  const strip = (route: string) => route.replace(/\/:\w+\?/g, "");

  it("are ignored in exclusions and in the list", () => {
    expect(
      findProblems(
        [],
        [DATA],
        [{ route: `${DATA}/:id?`, reason: "probe" }],
        strip,
      ),
    ).toEqual([]);
    const [scenario] = groupScenarios(
      [test({ routes: [`${DATA}/:id?`, DATA] })],
      strip,
    );
    expect(scenario.routes).toEqual([DATA]);
  });
});

describe("groupScenarios", () => {
  it("merges the tests of a name and sorts by name", () => {
    const scenarios = groupScenarios([
      test({
        tags: ["scenario", "sc:data.purge", "sc:data.create", "mock"],
      }),
      test({ file: "e2e/b.scenario.spec.ts", title: "creates again" }),
    ]);
    expect(scenarios.map((s) => [s.name, s.status, s.tests.length])).toEqual([
      ["data.create", "test", 2],
      ["data.purge", "mock", 1],
    ]);
    expect(scenarios[0].description).toBe("creates again; creates a folder");
  });

  it("reports a pending scenario with its reason", () => {
    const [scenario] = groupScenarios([
      test({ pending: true, reason: "no | server" }),
    ]);
    expect(scenario).toMatchObject({
      status: "pending",
      reason: "no | server",
    });
    expect(toMarkdown([scenario])).toContain("pending: no \\| server");
  });
});

describe("screenRoutes", () => {
  it("keeps screens and drops layouts, splats and redirects", () => {
    const route = (path: string, renders: string[], hasChildren = false) => ({
      path,
      renders,
      hasChildren,
    });
    expect(
      screenRoutes([
        route("/admin", ["AdminScopeLayout"], true),
        route("/admin/*", ["UnknownRoutePage"]),
        route("/session", ["ProjectScopedRedirect"]),
        route("/logs", []),
        route("/ai-agent", ["AIAgentPage", "WebUINavigate"]),
        route("/runtime-variants/:id", ["BAIErrorBoundary", "DetailPage"]),
      ]),
    ).toEqual(["/ai-agent", "/runtime-variants/:id"]);
  });
});

describe("runner reports", () => {
  const read = (...annotations: object[][]) =>
    fromPlaywright({
      suites: [
        {
          specs: annotations.map((list) => ({
            title: "t",
            line: 1,
            file: "a.scenario.spec.ts",
            tags: [],
            tests: [{ annotations: list }],
          })),
        },
      ],
    }).map((t) => [t.pending, t.reason]);

  // The annotations `playwright test --list --reporter=json` reports for each.
  it("reads a skip as pending unless it is only a condition", () => {
    expect(
      read(
        // test.skip(title, body), and a test of a test.describe.skip group
        [{ type: "skip" }],
        // test.skip(title, { annotation: skip with a description }, body)
        [{ type: "skip", description: "why" }, { type: "skip" }],
        // test.skip(true, reason) in a group
        [{ type: "skip", description: "no server" }],
      ),
    ).toEqual([
      [true, undefined],
      [true, "why"],
      [false, undefined],
    ]);
  });

  it("reads Playwright annotations, nested suites included", () => {
    const spec = (annotations: object[]) => ({
      title: "t",
      line: 7,
      file: "a.spec.ts",
      tags: [],
      tests: [{ annotations }],
    });
    const tests = fromPlaywright({
      suites: [
        {
          suites: [
            {
              specs: [
                spec([{ type: "route", description: "/a" }]),
                spec([
                  { type: "fixme", description: "why" },
                  { type: "fixme" },
                ]),
                spec([{ type: "skip" }]),
                spec([{ type: "skip", description: "admin server only" }]),
              ],
            },
          ],
        },
      ],
    });
    expect(tests[0]).toMatchObject({ file: "e2e/a.spec.ts", routes: ["/a"] });
    expect(tests.map((t) => [t.pending, t.reason])).toEqual([
      [false, undefined],
      [true, "why"],
      [true, undefined],
      [false, undefined],
    ]);
  });
});
