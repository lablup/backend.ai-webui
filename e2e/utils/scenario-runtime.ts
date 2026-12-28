/**
 * Runtime variants and runtime parameters the Runtime variant and Runtime
 * parameter scenarios prepare and remove, each named `e2e-…` and made for one
 * test.
 */
import { uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';

type Cleanup = (remove: () => Promise<unknown>) => void;

export async function createRuntimeVariant(cleanup: Cleanup) {
  const name = uniqueName('variant');
  cleanup(() => removeRuntimeVariant(name));
  const { adminCreateRuntimeVariant } = await apiGql<{
    adminCreateRuntimeVariant: { entityId: string };
  }>(
    `mutation ($input: CreateRuntimeVariantInput!) {
       adminCreateRuntimeVariant(input: $input) { entityId }
     }`,
    { input: { name, description: 'Made by a scenario' } },
  );
  return { entityId: adminCreateRuntimeVariant.entityId, name };
}

async function removeRuntimeVariant(name: string) {
  const { adminRuntimeVariants } = await apiGql<{
    adminRuntimeVariants: { items: { entityId: string }[] };
  }>(
    `query ($filter: AdminRuntimeVariantFilter) {
       adminRuntimeVariants(filter: $filter, limit: 1) { items { entityId } }
     }`,
    { filter: { name: { equals: name } } },
  );
  const variant = adminRuntimeVariants.items[0];
  if (!variant) return;
  await apiGql(
    `mutation ($id: UUID!) { purgeRuntimeVariant(id: $id) { entityId } }`,
    { id: variant.entityId },
  );
}

export type ServerParameter = {
  entityId: string;
  runtimeVariantId: string;
  name: string;
  key: string;
  presetTarget: string;
  valueType: string;
  defaultValue: string | null;
};

export async function findParameter(
  name: string,
): Promise<ServerParameter | undefined> {
  const { adminRuntimeVariantPresets } = await apiGql<{
    adminRuntimeVariantPresets: { items: ServerParameter[] };
  }>(
    `query ($filter: AdminRuntimeVariantPresetFilter) {
       adminRuntimeVariantPresets(filter: $filter, limit: 1) {
         items {
           entityId runtimeVariantId name key presetTarget valueType
           defaultValue
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminRuntimeVariantPresets.items[0];
}

export async function removeParameter(name: string) {
  const parameter = await findParameter(name);
  if (!parameter) return;
  await apiGql(
    `mutation ($id: UUID!) {
       purgeRuntimeVariantPreset(id: $id) { entityId }
     }`,
    { id: parameter.entityId },
  );
}

/** A string parameter of the variant, passed as an environment variable. */
export async function createParameter(cleanup: Cleanup, variantId: string) {
  const name = uniqueName('param');
  const key = name.replaceAll('-', '_').toUpperCase();
  cleanup(() => removeParameter(name));
  await apiGql(
    `mutation ($input: CreateRuntimeVariantPresetInput!) {
       adminCreateRuntimeVariantPreset(input: $input) { entityId }
     }`,
    {
      input: {
        runtimeVariantId: variantId,
        name,
        key,
        presetTarget: 'ENV',
        valueType: 'STR',
        defaultValue: 'before',
      },
    },
  );
  return { name, key };
}
