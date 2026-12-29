import { Page, Request } from '@playwright/test';
import { randomUUID } from 'crypto';

/**
 * Mocks a label onto the first row of an admin list whose query reads each row's
 * `entityLabels`, so a label-token click can be exercised without writing labels
 * onto shared entities (roles, role presets).
 *
 * - `listQuery` answers from the real backend; the first unfiltered response
 *   picks the target row (its `items[0].entityId`).
 * - That row gets `label` appended to its real labels in every response.
 * - A `listQuery` whose `filter.labels` carries the label answers with the
 *   target row only, as a manager holding that label would.
 *
 * Call before the navigation that loads the list.
 */
export async function mockEntityLabelOnFirstRow(
  page: Page,
  options: {
    listQuery: string;
    connectionField: string;
    label: { key: string; value: string };
  },
): Promise<{ targetName: () => string | undefined }> {
  const { listQuery, connectionField, label } = options;
  const fieldId = randomUUID();
  const mockedLabel = {
    id: Buffer.from(`EntityLabel:${fieldId}`).toString('base64'),
    fieldId,
    key: label.key,
    value: label.value,
  };
  let unfiltered: any = null;
  let target: any = null;

  await page.route(/\/admin\/gql/, async (route) => {
    const body = parseGraphQLBody(route.request());
    const operation = body?.query?.match(/(?:query|mutation)\s+(\w+)/)?.[1];
    if (operation !== listQuery) {
      await route.fallback();
      return;
    }
    if (isLabelFilter(body?.variables?.filter, label) && unfiltered) {
      const json = structuredClone(unfiltered);
      json.data[connectionField] = {
        ...json.data[connectionField],
        totalCount: 1,
        items: [target],
      };
      await route.fulfill({ json });
      return;
    }
    const response = await route.fetch();
    const json = await response.json();
    const items = json?.data?.[connectionField]?.items ?? [];
    const row = target
      ? items.find((item: any) => item.entityId === target.entityId)
      : items[0];
    if (row) {
      row.entityLabels.items = [...row.entityLabels.items, mockedLabel];
      if (!unfiltered) {
        unfiltered = json;
        target = row;
      }
    }
    await route.fulfill({ response, json });
  });

  return { targetName: () => target?.name ?? undefined };
}

/** Whether `filter` selects entities carrying `label`, as a token click writes it. */
export function isLabelFilter(
  filter: any,
  label: { key: string; value: string },
): boolean {
  const some = filter?.labels?.some;
  return (
    some?.key?.iEquals === label.key && some?.value?.iEquals === label.value
  );
}

/** Resolves with the variables of the next `operation` request matching `predicate`. */
export async function waitForGraphQLVariables(
  page: Page,
  operation: string,
  predicate: (variables: Record<string, any>) => boolean,
): Promise<Record<string, any>> {
  const request = await page.waitForRequest(
    (req) => {
      const body = parseGraphQLBody(req);
      return (
        new RegExp(`query\\s+${operation}\\b`).test(body?.query ?? '') &&
        predicate(body?.variables ?? {})
      );
    },
    { timeout: 20000 },
  );
  return parseGraphQLBody(request)?.variables ?? {};
}

function parseGraphQLBody(
  request: Request,
): { query?: string; variables?: Record<string, any> } | null {
  if (request.method() !== 'POST' || !/\/admin\/gql/.test(request.url())) {
    return null;
  }
  try {
    return request.postDataJSON();
  } catch {
    return null;
  }
}
