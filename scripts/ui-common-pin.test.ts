import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  compareVersions,
  isCanary,
  isExactVersion,
  isPreview,
  pinNote,
  pinProblem,
  readLocal,
  readPins,
  releaseProblem,
  upgradeFrom,
  upgradePlan,
  writeLocal,
  writePins,
} from "./ui-common-pin.mjs";

const WORKSPACE = `catalog:
  "@astryxdesign/lab": 0.7.0-canary.97a0d31
  "@lablup/ui-common": 0.2.0-alpha.19
  "@lablup/ui-common-cli": 0.2.0-alpha.19
  "@babel/core": ^7.29.7
`;

describe("readPins / writePins", () => {
  it("reads and moves both pins, leaving the rest", () => {
    expect(readPins(WORKSPACE)).toEqual(["0.2.0-alpha.19", "0.2.0-alpha.19"]);
    const canary = "0.2.0-alpha.19.canary-20261019094312-2ba8853ab";
    const next = writePins(WORKSPACE, [canary, canary]);
    expect(readPins(next)).toEqual([canary, canary]);
    expect(next).toContain('"@astryxdesign/lab": 0.7.0-canary.97a0d31');
  });
});

describe("readLocal / writeLocal", () => {
  const withOverrides = `${WORKSPACE}
overrides:
  tar-fs@2: 2.1.4

allowBuilds:
  core-js: true
`;

  it("adds the local overrides under overrides: and removes them again", () => {
    const local = writeLocal(withOverrides, [
      "file:/tmp/a.tgz",
      "file:/tmp/b.tgz",
    ]);
    expect(readLocal(local)).toEqual(["file:/tmp/a.tgz", "file:/tmp/b.tgz"]);
    expect(readPins(local)).toEqual(["0.2.0-alpha.19", "0.2.0-alpha.19"]);
    expect(local).toContain(
      '  "@lablup/ui-common-cli": "file:/tmp/b.tgz"\n  tar-fs@2',
    );
    expect(writeLocal(local, null)).toBe(withOverrides);
    expect(readLocal(withOverrides)).toBeNull();
  });
});

describe("pinProblem", () => {
  it("lets releases and canaries merge", () => {
    expect(pinProblem("0.2.0-alpha.19")).toBeNull();
    expect(
      pinProblem("0.2.0-alpha.19.canary-20261019094312-2ba8853ab"),
    ).toBeNull();
  });

  it("refuses previews, local builds and ranges", () => {
    expect(pinProblem("0.2.0-alpha.19.pr-78-20261019094312-2ba8853ab")).toMatch(
      /lablup\/ui-common#78/,
    );
    expect(pinProblem("file:/tmp/lablup-ui-common-0.2.0-alpha.19.tgz")).toMatch(
      /local/,
    );
    expect(pinProblem("^0.2.0-alpha.19")).toMatch(/not an exact version/);
  });

  it("recognises a preview on a plain base too", () => {
    const spec = "0.2.1-pr-78-20261019100754-612c52626";
    expect(isPreview(spec)).toBe(true);
    expect(pinProblem(spec)).toMatch(/lablup\/ui-common#78/);
    expect(isPreview("0.2.1-canary-20261019100754-612c52626")).toBe(false);
  });

  it("treats a preview as an exact version an upgrade can start from", () => {
    const preview = "0.2.0-alpha.19.pr-78-20261019100754-612c52626";
    expect(isExactVersion(preview)).toBe(true);
    expect(isExactVersion("file:/tmp/a.tgz")).toBe(false);
    expect(
      compareVersions("0.2.0-alpha.20.pr-78-20261020000000-abc", preview),
    ).toBeGreaterThan(0);
  });
});

describe("releaseProblem", () => {
  it("lets only plain X.Y.Z releases ship in a stable webui tag", () => {
    expect(releaseProblem("0.2.0")).toBeNull();
    expect(releaseProblem("0.2.1")).toBeNull();
    expect(releaseProblem("0.2.0-alpha.22")).toMatch(/prerelease/);
    expect(releaseProblem("0.3.0-beta.1")).toMatch(/prerelease/);
  });

  it("refuses a canary on a prerelease or a plain base", () => {
    for (const spec of [
      "0.2.0-alpha.22.canary-20261203030622-22151b641",
      "0.2.1-canary-20261203030622-22151b641",
    ]) {
      expect(isCanary(spec)).toBe(true);
      expect(pinProblem(spec)).toBeNull();
      expect(releaseProblem(spec)).toMatch(
        /canary of lablup\/ui-common@22151b641, not a release/,
      );
    }
    expect(isCanary("0.2.1-pr-78-20261019100754-612c52626")).toBe(false);
  });

  it("refuses what --check refuses", () => {
    expect(releaseProblem("0.2.1-pr-78-20261019100754-612c52626")).toMatch(
      /lablup\/ui-common#78/,
    );
    expect(releaseProblem("file:/tmp/a.tgz")).toMatch(/local/);
    expect(releaseProblem("^0.2.0")).toMatch(/not an exact version/);
  });
});

describe("compareVersions", () => {
  it("orders canaries and previews between releases", () => {
    const canary = "0.2.0-alpha.19.canary-20261019094312-2ba8853ab";
    expect(compareVersions(canary, "0.2.0-alpha.19")).toBeGreaterThan(0);
    expect(compareVersions(canary, "0.2.0-alpha.20")).toBeLessThan(0);
    expect(compareVersions("0.2.0-alpha.10", "0.2.0-alpha.9")).toBeGreaterThan(
      0,
    );
    expect(compareVersions("0.2.0", "0.2.0-alpha.20")).toBeGreaterThan(0);
    expect(compareVersions("0.2.0-alpha.19", "0.2.0-alpha.19")).toBe(0);
  });

  it("puts a plain base's canary after that release and before the next", () => {
    const canary = "0.2.1-canary-20261203030622-22151b641";
    expect(compareVersions(canary, "0.2.0")).toBeGreaterThan(0);
    expect(compareVersions("0.2.1", canary)).toBeGreaterThan(0);
  });
});

describe("upgradeFrom", () => {
  it("leaves a release alone", () => {
    expect(upgradeFrom("0.2.0-alpha.22")).toBe("0.2.0-alpha.22");
    expect(upgradeFrom("0.2.0")).toBe("0.2.0");
  });

  it("starts a build's upgrade just below the release it leads to", () => {
    expect(upgradeFrom("0.2.0-alpha.22.pr-185-20261202052415-192303bac")).toBe(
      "0.2.0-alpha.21",
    );
    expect(upgradeFrom("0.2.1-canary-20261203030622-22151b641")).toBe(
      "0.2.1-0",
    );
    expect(upgradeFrom("0.2.0-alpha.0.canary-20261203030622-22151b641")).toBe(
      "0.2.0-alpha",
    );
    expect(upgradeFrom("0.2.0-rc.0.canary-20261203030622-22151b641")).toBe(
      "0.2.0-rc",
    );
  });
});

describe("upgradePlan", () => {
  const preview = "0.2.0-alpha.22.pr-185-20261202052415-192303bac";
  const canary = "0.2.0-alpha.22.canary-20261203000000-abcdef123";

  it("runs the upgrade when a preview is repinned to its canary (#11564)", () => {
    expect(upgradePlan(preview, canary)).toEqual({
      from: "0.2.0-alpha.21",
      reason: null,
    });
    expect(
      upgradePlan(
        "0.2.1-pr-78-20261204000000-612c52626",
        "0.2.1-canary-20261203030622-22151b641",
      ),
    ).toEqual({ from: "0.2.1-0", reason: null });
  });

  it("runs from a release pin as before", () => {
    expect(upgradePlan("0.2.0-alpha.21", canary)).toEqual({
      from: "0.2.0-alpha.21",
      reason: null,
    });
  });

  it("says why it skips", () => {
    expect(upgradePlan(canary, canary).reason).toBe("the pin did not move");
    expect(upgradePlan("^0.2.0", canary).reason).toMatch(
      /not an exact version/,
    );
    expect(
      upgradePlan("0.2.1-pr-78-20261204000000-612c52626", "0.2.0").reason,
    ).toBe("0.2.0 is not after 0.2.1-0");
  });
});

describe("pinNote", () => {
  const preview = "0.2.0-alpha.22.pr-185-20261202052415-192303bac";
  const canary = "0.2.0-alpha.22.canary-20261203000000-abcdef123";
  const later = "0.2.0-alpha.22.canary-20261208010518-26752c021";

  it("warns when a preview is replaced by another build of its base", () => {
    expect(pinNote(preview, canary)).toMatch(/lablup\/ui-common#185/);
    expect(pinNote(preview, later)).toMatch(/lablup\/ui-common#185/);
  });

  it("stays quiet on a routine canary bump and warns on a step back", () => {
    expect(pinNote(canary, later)).toBeNull();
    expect(pinNote(later, canary)).toMatch(/built before/);
  });

  it("treats a build as leading to its release", () => {
    expect(pinNote(canary, "0.2.0-alpha.22")).toBeNull();
    expect(pinNote(canary, "0.2.0-alpha.21")).toMatch(/sorts before/);
    expect(pinNote("0.2.0-alpha.22", "0.2.0-alpha.21")).toMatch(/sorts before/);
    expect(pinNote("0.2.0-alpha.21", canary)).toBeNull();
  });
});

describe("--check on a workspace file", () => {
  const SCRIPT = resolve(__dirname, "ui-common-pin.mjs");
  const dir = mkdtempSync(join(tmpdir(), "ui-common-pin-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const run = (spec: string | null, ...args: string[]) => {
    const file = join(dir, "pnpm-workspace.yaml");
    if (spec) writeFileSync(file, WORKSPACE.replaceAll("0.2.0-alpha.19", spec));
    return spawnSync(
      process.execPath,
      [SCRIPT, "--check", ...args, spec ? file : join(dir, "missing.yaml")],
      { encoding: "utf8" },
    );
  };

  it("exits 1 on a canary, naming its commit, and 0 on a release", () => {
    const canary = run("0.2.1-canary-20261203030622-22151b641", "--release");
    expect(canary.status).toBe(1);
    expect(canary.stderr).toMatch(/lablup\/ui-common@22151b641/);
    expect(run("0.2.1", "--release").status).toBe(0);
  });

  it("exits 1 on a prerelease", () => {
    const alpha = run("0.2.0-alpha.22", "--release");
    expect(alpha.status).toBe(1);
    expect(alpha.stderr).toMatch(/not a plain X\.Y\.Z release/);
  });

  it("gives a preview the release advice, not main's", () => {
    const preview = run("0.2.1-pr-78-20261019100754-612c52626", "--release");
    expect(preview.status).toBe(1);
    expect(preview.stderr).toMatch(/pins a plain X\.Y\.Z ui-common release/);
    expect(preview.stderr).not.toMatch(/ui-common:pin canary/);
  });

  it("exits 2 when it cannot read the pins, and on a file without --release", () => {
    expect(run(null, "--release").status).toBe(2);
    expect(run("0.2.1", "--allow-preview").status).toBe(2);
  });
});
