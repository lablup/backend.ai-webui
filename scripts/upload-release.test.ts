import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import uploadRelease from "../upload-release.js";

const { uploadAssets } = uploadRelease;

type Outcome = "ok" | { status?: number; errors?: unknown[] };

const httpError = (status: number | undefined, errors?: unknown[]) =>
  Object.assign(new Error(status ? `HTTP ${status}` : "socket hang up"), {
    status,
    response: status ? { data: { errors } } : undefined,
  });

// A fake Octokit whose POST answers come from a per-file queue of outcomes.
const fakeOctokit = (
  plan: Record<string, Outcome[]>,
  existing: { name: string; state: string }[] = [],
) => {
  const calls: string[] = [];
  return {
    calls,
    rest: { repos: { listReleaseAssets: () => undefined } },
    paginate: async () => existing,
    request: async ({ name }: { name: string }) => {
      calls.push(name);
      const next = plan[name].shift() ?? "ok";
      if (next === "ok") return { status: 201 };
      throw httpError(next.status, next.errors);
    },
  };
};

const silent = { log: () => {}, error: () => {} };

describe("uploadAssets", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "upload-release-"));
    for (const f of ["a.zip", "b.pdf", "c.dmg"]) {
      fs.writeFileSync(path.join(dir, f), f);
    }
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  const run = (octokit: ReturnType<typeof fakeOctokit>, assets: string[]) =>
    uploadAssets({
      octokit,
      owner: "o",
      repo: "r",
      releaseId: 1,
      uploadUrl: "https://uploads.example/assets",
      folder: dir,
      assets,
      log: silent,
    });

  it("returns no failures when every upload succeeds", async () => {
    const octokit = fakeOctokit({ "a.zip": ["ok"], "b.pdf": ["ok"] });
    expect(await run(octokit, ["a.zip", "b.pdf"])).toEqual([]);
  });

  it("attempts every asset and reports each failure with its error", async () => {
    const octokit = fakeOctokit({
      "a.zip": [{ status: 403, errors: [{ message: "forbidden" }] }],
      "b.pdf": ["ok"],
      "c.dmg": [{ status: 404 }],
    });
    const failed = await run(octokit, ["a.zip", "b.pdf", "c.dmg"]);
    expect(failed.map((f: { filename: string }) => f.filename).sort()).toEqual([
      "a.zip",
      "c.dmg",
    ]);
    expect(failed.find((f: { filename: string }) => f.filename === "a.zip").error).toMatch(
      /HTTP 403.*forbidden/,
    );
    expect(octokit.calls).toContain("b.pdf");
  });

  it("reports an upload error that reaches the script as that asset's failure", async () => {
    const octokit = fakeOctokit({ "a.zip": [{}] });
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/socket hang up/);
    expect(octokit.calls).toHaveLength(1);
  });

  it("treats an asset already uploaded on the release as done (re-run)", async () => {
    const octokit = fakeOctokit(
      { "a.zip": [{ status: 422, errors: [{ code: "already_exists" }] }] },
      [{ name: "a.zip", state: "uploaded" }],
    );
    expect(await run(octokit, ["a.zip"])).toEqual([]);
  });

  it("fails an existing asset the release does not list by that name", async () => {
    const octokit = fakeOctokit(
      { "a.zip": [{ status: 422, errors: [{ code: "already_exists" }] }] },
      [{ name: "a-renamed.zip", state: "uploaded" }],
    );
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/lists no asset by that name/);
  });

  it("names the listing, not the upload, when listing the assets fails", async () => {
    const octokit = {
      ...fakeOctokit({
        "a.zip": [{ status: 422, errors: [{ code: "already_exists" }] }],
      }),
      paginate: async () => {
        throw httpError(502);
      },
    };
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/listing the release assets failed: HTTP 502/);
  });

  it("fails an existing asset left half-uploaded by an earlier attempt", async () => {
    const octokit = fakeOctokit(
      { "a.zip": [{ status: 422, errors: [{ code: "already_exists" }] }] },
      [{ name: "a.zip", state: "starter" }],
    );
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/state "starter"/);
  });
});
