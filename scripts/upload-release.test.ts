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
  existing: { id?: number; name: string; state: string }[] = [],
  deleteOutcome: Outcome = "ok",
) => {
  const calls: string[] = [];
  const deleted: number[] = [];
  return {
    calls,
    deleted,
    rest: {
      repos: {
        listReleaseAssets: () => undefined,
        deleteReleaseAsset: async ({ asset_id }: { asset_id: number }) => {
          deleted.push(asset_id);
          if (deleteOutcome !== "ok") {
            throw httpError(deleteOutcome.status, deleteOutcome.errors);
          }
        },
      },
    },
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
      [{ id: 7, name: "a.zip", state: "uploaded" }],
    );
    expect(await run(octokit, ["a.zip"])).toEqual([]);
    expect(octokit.deleted).toEqual([]);
    expect(octokit.calls).toHaveLength(1);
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

  const alreadyExists = { status: 422, errors: [{ code: "already_exists" }] };

  it("deletes a `starter` leftover by id and uploads once more", async () => {
    const octokit = fakeOctokit({ "a.zip": [alreadyExists, "ok"] }, [
      { id: 42, name: "a.zip", state: "starter" },
    ]);
    expect(await run(octokit, ["a.zip"])).toEqual([]);
    expect(octokit.deleted).toEqual([42]);
    expect(octokit.calls).toHaveLength(2);
  });

  it("fails when deleting the `starter` leftover fails, without retrying", async () => {
    const octokit = fakeOctokit(
      { "a.zip": [alreadyExists, "ok"] },
      [{ id: 42, name: "a.zip", state: "starter" }],
      { status: 403, errors: [{ message: "forbidden" }] },
    );
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/deleting the "starter" asset 42 failed: HTTP 403/);
    expect(octokit.calls).toHaveLength(1);
  });

  it("fails when the upload after deleting the leftover fails, and retries only once", async () => {
    const octokit = fakeOctokit({ "a.zip": [alreadyExists, alreadyExists, "ok"] }, [
      { id: 42, name: "a.zip", state: "starter" },
    ]);
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/retry after deleting the "starter" asset failed: HTTP 422/);
    expect(octokit.deleted).toEqual([42]);
    expect(octokit.calls).toHaveLength(2);
  });

  it("fails an existing asset in any other state, without deleting it", async () => {
    const octokit = fakeOctokit({ "a.zip": [alreadyExists] }, [
      { id: 42, name: "a.zip", state: "open" },
    ]);
    const failed = await run(octokit, ["a.zip"]);
    expect(failed[0].error).toMatch(/state "open"; delete it and re-run/);
    expect(octokit.deleted).toEqual([]);
  });
});
