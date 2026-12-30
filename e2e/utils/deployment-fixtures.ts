/**
 * Deployment e2e helpers: the Add Revision preset (found or created over
 * GraphQL, see {@link ensureDeploymentPreset}), the UI deployment-shell
 * create/delete flows, and the Add Revision modal's select driver. Model
 * folders are prepared through `./api/project-deployments`.
 */
import { navigateTo } from './test-util';
import { expect, Page } from '@playwright/test';

/**
 * The runtime variant / image / resources the provisioned preset uses. These
 * mirror the hand-seeded `mockvllm-preset` this replaces: the "custom" variant
 * (start command driven by the folder's model-definition.yaml / the preset's
 * startupCommand — no vLLM/SGLang runtime needed) and a deliberately GPU-free
 * resource footprint so the revision schedules on any agent.
 */
const RUNTIME_VARIANT_NAME = 'custom';
const PREFERRED_IMAGE_NAME = 'bai/ngc-pytorch';
const PRESET_RESOURCE_SLOTS = [
  { resourceType: 'cpu', quantity: '2' },
  { resourceType: 'mem', quantity: '2147483648' }, // 2 GiB
];

/** How old an `e2e-dfx-*` preset must be before the stale sweep removes it. */
const STALE_PRESET_AGE_MS = 2 * 60 * 60 * 1000; // 2 hours

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Shared deployment-shell helpers, used verbatim by both deployment specs
 * (deployment-lifecycle / deployment-access-token). They live here — the
 * shared home for deployment e2e utilities — rather than being copy-pasted
 * into each spec, so the two specs can never drift apart.
 */
export function escapeForRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Creates a deployment shell from the /deployments list page. Caller must
 * already be on /deployments. Creating a deployment auto-navigates directly
 * to its detail page, so this resolves once that page has loaded and its
 * first-revision prompt is dismissed.
 */
export async function createDeploymentShell(
  page: Page,
  name: string,
): Promise<void> {
  await page.getByRole('button', { name: 'Create Deployment' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create Deployment' });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  await dialog.getByRole('textbox', { name: /Deployment Name/ }).fill(name);
  await dialog.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByRole('heading', { level: 3, name })).toBeVisible({
    timeout: 20000,
  });
  // The detail page offers the first revision right after creation (#11499),
  // unless the deployment already has one; dismiss it only when it shows.
  const prompt = page.getByRole('dialog', {
    name: 'Add a revision to start serving',
  });
  const isPromptShown = await prompt
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  if (isPromptShown) {
    await prompt.getByRole('button', { name: 'Later', exact: true }).click();
    await expect(prompt).toBeHidden();
  }
}

/** Opens a page tab of the deployment detail page; only the open tab is mounted. */
export async function openDeploymentTab(
  page: Page,
  name:
    | 'Events'
    | 'Revision'
    | 'Monitoring'
    | 'Auto-scaling'
    | 'Access Tokens'
    | 'Basic Information',
): Promise<void> {
  const tab = page
    .getByRole('navigation', { name: 'Deployment sections' })
    .getByRole('button', { name, exact: true });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-current', 'true');
}

/**
 * Permanently deletes a deployment via the list page's per-row delete icon
 * and the typed-name "Delete Deployment" confirmation modal, then verifies
 * the row is actually gone (not just that the button was clicked).
 */
export async function deleteDeploymentAndVerify(
  page: Page,
  name: string,
): Promise<void> {
  const row = page.getByRole('row', {
    name: new RegExp(escapeForRegExp(name)),
  });
  // The list can take longer to fetch/render while the shared QA cluster is
  // busy, and it is fetched once per navigation — right after a revision is
  // attached the backend's list read can lag behind the mutation (observed
  // live: a row absent across one full in-page wait appeared on the next
  // fresh navigation). A single in-page wait never refetches, so poll with
  // re-navigation instead — the same retry-by-refetch pattern as
  // verifyVFolder in test-util.ts.
  await expect(async () => {
    await navigateTo(page, 'deployments');
    await expect(row).toBeVisible({ timeout: 15000 });
  }).toPass({ timeout: 60_000 });
  await row.getByRole('button', { name: 'delete' }).click();

  const dialog = page.getByRole('dialog', { name: /Delete Deployment/ });
  await expect(dialog).toBeVisible({ timeout: 10000 });
  const deleteButton = dialog.getByRole('button', {
    name: 'Delete',
    exact: true,
  });
  await expect(deleteButton).toBeDisabled();
  await page.getByPlaceholder(name).fill(name);
  await expect(deleteButton).toBeEnabled({ timeout: 5000 });
  await deleteButton.click();

  await expect(page.getByText(name).first()).toBeHidden({ timeout: 30000 });
}

export interface DeploymentFixtures {
  /**
   * Preset name selectable in the Add Revision modal — either a compatible
   * pre-existing preset that was found on the cluster, or a fresh
   * `e2e-dfx-*` one this run created.
   */
  presetName: string;
  /**
   * Raw preset UUID as required by `adminDeleteDeploymentRevisionPreset` —
   * set ONLY when this run created the preset. Unset when a pre-existing
   * compatible preset was reused, so cleanup never deletes something this
   * run does not own.
   */
  presetId?: string;
}

/**
 * Runs a GraphQL operation through the logged-in page's `backendaiclient`.
 * The strawberry-graph fields used here (runtimeVariants, deployment presets)
 * are reachable through `client.query` with the session login the e2e helpers
 * already perform — confirmed by live probing. Throws on any GraphQL error.
 */
async function gqlViaClient(
  page: Page,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<any> {
  const result = await page.evaluate(
    async ({ query, variables }) => {
      const client = (globalThis as any).backendaiclient;
      if (!client) {
        return {
          ok: false as const,
          error: 'backendaiclient is not initialized (is the page logged in?)',
        };
      }
      try {
        return {
          ok: true as const,
          data: await client.query(query, variables),
        };
      } catch (error: any) {
        return {
          ok: false as const,
          error:
            (error && (error.message || error.title)) ||
            JSON.stringify(error)?.slice(0, 500),
        };
      }
    },
    { query, variables },
  );
  if (!result.ok) {
    throw new Error(`GraphQL operation failed: ${result.error}`);
  }
  return result.data;
}

/**
 * Strawberry Node ids are base64 `TypeName:<uuid>` global ids, but the
 * mutation inputs (`runtimeVariantId`, delete-by-id) take the raw UUID —
 * confirmed by live probing (`RuntimeVariant:7361e24b-…` decoded vs. the raw
 * `runtimeVariantId` echoed back by the create mutation).
 */
function toRawUUID(id: string): string {
  if (UUID_RE.test(id)) return id;
  const decoded = Buffer.from(id, 'base64').toString('utf-8');
  const raw = decoded.split(':').pop() ?? '';
  if (!UUID_RE.test(raw)) {
    throw new Error(`Cannot extract a raw UUID from id "${id}" ("${decoded}")`);
  }
  return raw;
}

/**
 * Best-effort sweep of `e2e-dfx-*` presets leaked by previously interrupted
 * runs. Presets are the one provisioned resource no existing safety net
 * covers (the global teardown sweeps `e2e-*` folders/services/users, but not
 * deployment presets). Only presets older than {@link STALE_PRESET_AGE_MS}
 * are removed so concurrently-running specs can never sweep each other's
 * freshly provisioned preset. Never throws.
 */
async function sweepStaleDeploymentPresets(page: Page): Promise<void> {
  try {
    const data = await gqlViaClient(
      page,
      `query {
        deploymentRevisionPresets(
          filter: { name: { startsWith: "e2e-dfx-" } }
          limit: 50
        ) {
          edges { node { id name createdAt } }
        }
      }`,
    );
    const nodes: Array<{ id: string; name: string; createdAt: string }> = (
      data.deploymentRevisionPresets?.edges ?? []
    ).map((e: any) => e.node);
    for (const node of nodes) {
      const ageMs = Date.now() - new Date(node.createdAt).getTime();
      if (!(ageMs > STALE_PRESET_AGE_MS)) continue;
      await gqlViaClient(
        page,
        `mutation($id: UUID!) {
          adminDeleteDeploymentRevisionPreset(id: $id) { id }
        }`,
        { id: toRawUUID(node.id) },
      );
      console.log(
        `[deployment-fixtures] swept stale preset "${node.name}" (age ${Math.round(ageMs / 60000)}m)`,
      );
    }
  } catch (error) {
    console.warn(
      '[deployment-fixtures] stale preset sweep failed (ignored):',
      error,
    );
  }
}

/**
 * Finds a pre-existing preset compatible with the provisioned model folder,
 * or returns null when the cluster has none. Compatibility means the preset
 * could actually start the folder's mock server:
 *  - "custom" runtime variant (start command driven, no vLLM/SGLang engine);
 *  - GPU-free resource slots (only cpu/mem), so it schedules on any agent;
 *  - a container image is set (revision creation needs one).
 * Two ownership/uniqueness guards apply on top:
 *  - `e2e-dfx-*` presets are NEVER reuse candidates: one of those may be a
 *    concurrently-running test's still-in-flight preset, and its owning run
 *    deletes it at cleanup — reusing it would let that cleanup pull the
 *    preset out from under this run. Only genuinely pre-existing
 *    (hand-seeded) presets are safe to share, since nothing ever deletes
 *    them.
 *  - The preset's name must resolve to exactly one preset under the Add
 *    Revision modal's server-side "contains" search — i.e. no OTHER preset
 *    name contains it as a substring AND no other preset shares the exact
 *    same name. {@link selectRevisionModalOption} clicks the option row
 *    matched by name, so a name matching two or more presets (common:
 *    Backend.AI clusters carry same-named presets, one per runtime variant)
 *    could select the wrong row. Both conditions collapse to a single count
 *    check (see the filter below).
 *
 * The match is deterministic: candidates are ordered by rank then name, so
 * repeated runs against the same cluster always pick the same preset.
 */
async function findCompatiblePreset(
  page: Page,
): Promise<{ name: string } | null> {
  const data = await gqlViaClient(
    page,
    `query {
      deploymentRevisionPresets(limit: 100) {
        edges { node {
          name rank
          runtimeVariant { name }
          image { id }
          resourceSlots { slotName }
        } }
      }
    }`,
  );
  const presets: Array<{
    name: string;
    rank: number;
    runtimeVariant: { name: string } | null;
    image: { id: string } | null;
    resourceSlots: Array<{ slotName: string }> | null;
  }> = (data.deploymentRevisionPresets?.edges ?? []).map((e: any) => e.node);

  const allNames = presets.map((p) => p.name);
  const candidates = presets
    .filter(
      (p) =>
        !p.name.startsWith('e2e-dfx-') &&
        p.runtimeVariant?.name === RUNTIME_VARIANT_NAME &&
        p.image != null &&
        (p.resourceSlots ?? []).every((s) =>
          ['cpu', 'mem'].includes(s.slotName),
        ) &&
        // The name must resolve to EXACTLY ONE preset under the modal's
        // server-side "contains" search, or selectRevisionModalOption's
        // click-by-name could land on the wrong row. Counting the names that
        // contain p.name catches both failure modes at once: a longer name
        // that has p.name as a substring, AND another preset sharing p.name
        // verbatim (Backend.AI clusters routinely carry same-named presets —
        // one per runtime variant, e.g. two "cpu-medium"s). An identity
        // skip (`n === p.name`) cannot express the latter: the duplicate is
        // an equal string, so it would be skipped as "self".
        allNames.filter((n) => n.includes(p.name)).length === 1,
    )
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

  return candidates.length > 0 ? { name: candidates[0].name } : null;
}

/**
 * Ensures a preset usable by the Add Revision flow exists, reusing a
 * compatible pre-existing one when the cluster has it (never modified, never
 * deleted by us) and creating an `e2e-dfx-*` one as the admin otherwise.
 * Returns the preset's selectable name plus, ONLY when this call created it,
 * the raw UUID cleanup should delete.
 */
export async function ensureDeploymentPreset(
  page: Page,
): Promise<{ presetName: string; presetId?: string }> {
  await sweepStaleDeploymentPresets(page);

  const existing = await findCompatiblePreset(page);
  if (existing) {
    console.log(
      `[deployment-fixtures] reusing compatible pre-existing preset "${existing.name}"`,
    );
    return { presetName: existing.name };
  }

  const presetName = `e2e-dfx-preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // Resolve the "custom" runtime variant's raw UUID (per-cluster value).
  const rvData = await gqlViaClient(
    page,
    `query { runtimeVariants(limit: 100) { edges { node { id name } } } }`,
  );
  const variant = (rvData.runtimeVariants?.edges ?? [])
    .map((e: any) => e.node)
    .find((n: any) => n.name === RUNTIME_VARIANT_NAME);
  if (!variant) {
    throw new Error(
      `No "${RUNTIME_VARIANT_NAME}" runtime variant on this cluster — cannot provision a deployment preset`,
    );
  }

  // Resolve a CPU-capable image's raw UUID. Prefer a widely-seeded image
  // family; fall back to any python-ish image so the helper stays usable on
  // clusters with a different registry layout.
  const imgData = await gqlViaClient(
    page,
    `query { images(is_operation: false) { id name tag } }`,
  );
  const images: Array<{ id: string; name: string; tag: string }> =
    imgData.images ?? [];
  const image =
    images.find((i) => i.name === PREFERRED_IMAGE_NAME) ??
    images.find((i) => /python/i.test(i.name));
  if (!image) {
    throw new Error(
      `No "${PREFERRED_IMAGE_NAME}" (or python) image on this cluster — cannot provision a deployment preset`,
    );
  }

  // Create the preset. `clusterMode`/`clusterSize`/`imageId` are required
  // input fields (added in 26.4.4); values are a minimal GPU-free footprint
  // (SINGLE_NODE × 1, rolling, open to public) matching the fixture folder.
  const created = await gqlViaClient(
    page,
    `mutation($input: CreateDeploymentRevisionPresetInput!) {
      adminCreateDeploymentRevisionPreset(input: $input) {
        preset { id name }
      }
    }`,
    {
      input: {
        name: presetName,
        runtimeVariantId: toRawUUID(variant.id),
        imageId: toRawUUID(image.id),
        replicaCount: 1,
        openToPublic: true,
        deploymentStrategy: { type: 'ROLLING' },
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceSlots: PRESET_RESOURCE_SLOTS,
        startupCommand: 'python3 /models/mock_openai_server.py',
        description:
          'Self-provisioned by the webui deployment e2e specs — safe to delete.',
      },
    },
  );
  console.log(
    `[deployment-fixtures] no compatible preset on this cluster — created "${presetName}"`,
  );
  return {
    presetName,
    presetId: toRawUUID(created.adminCreateDeploymentRevisionPreset.preset.id),
  };
}

/**
 * Deletes the preset this run created (a reused one has no `presetId`).
 * Never throws. Delete the deployments using it first.
 */
export async function cleanupDeploymentFixtures(
  page: Page,
  fixtures: Partial<DeploymentFixtures>,
): Promise<void> {
  if (fixtures.presetId) {
    try {
      await gqlViaClient(
        page,
        `mutation($id: UUID!) {
          adminDeleteDeploymentRevisionPreset(id: $id) { id }
        }`,
        { id: fixtures.presetId },
      );
    } catch (error) {
      console.warn(
        `[deployment-fixtures] could not delete preset "${fixtures.presetName ?? fixtures.presetId}":`,
        error,
      );
    }
  }
}

/**
 * Searches an Add Revision modal select (field label "Preset" /
 * "Model Folder") and selects `optionName` — which must be unique on the
 * cluster, as every provisioned `e2e-dfx-*` name is.
 *
 * Both fields are `BAIComplexSelect`-backed (BAIAvailablePresetSelect /
 * BAIScopedVFolderSelect): the Astryx ComplexSelector's field trigger is a
 * `role="combobox"` named by the field label (`aria-haspopup="dialog"`), and
 * its popup is a
 * `role="dialog"` (aria-labelled with the same field label) hosting a search
 * `TextInput` with `role="combobox"` named "Search options"
 * (ui-common `uic.PagedSelector.searchOptions`, FR-3603 / #8914) plus a
 * `role="listbox"` of plain, clickable `role="option"` rows.
 *
 * Both selects search SERVER-side (the search text drives a refetch), so
 * after typing, the row for `optionName` only exists once the search
 * round-trip lands — waiting for that row and clicking it by name is the
 * settle gate AND the selection in one step (a click on the named row cannot
 * land on a stale neighbor the way blind keyboard-Enter could). The option
 * name is matched as a substring because the rows carry extra content in
 * their accessible name (e.g. the folder details in the description slot). The
 * closing assertion reads the trigger, which renders the selected label once
 * the selection committed.
 */
export async function selectRevisionModalOption(
  page: Page,
  fieldLabel: string,
  optionName: string,
): Promise<void> {
  await page.getByRole('combobox', { name: fieldLabel, exact: true }).click();
  const popup = page.getByRole('dialog', { name: fieldLabel, exact: true });
  await expect(popup).toBeVisible({ timeout: 10000 });
  await popup
    .getByRole('combobox', { name: 'Search options', exact: true })
    .fill(optionName);
  const option = popup.getByRole('option', { name: optionName }).first();
  await expect(option).toBeVisible({ timeout: 15000 });
  await option.click();
  await expect(popup).toBeHidden({ timeout: 5000 });
  await expect(
    page.getByRole('combobox', { name: fieldLabel, exact: true }),
  ).toContainText(optionName, { timeout: 5000 });
}
