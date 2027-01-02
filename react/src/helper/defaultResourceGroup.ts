/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { defaultResourceGroupQuery$data } from '../__generated__/defaultResourceGroupQuery.graphql';
import { graphql } from 'react-relay';

/**
 * The resource group a session of the project starts in while none is picked:
 * the default one, else the first by name.
 */
export const DEFAULT_RESOURCE_GROUP_QUERY = graphql`
  query defaultResourceGroupQuery($projectId: UUID!, $skip: Boolean!) {
    project(id: $projectId) @skip(if: $skip) {
      defaults: usableResourceGroups(filter: { isDefault: true }, limit: 1) {
        items {
          name
        }
      }
      firsts: usableResourceGroups(orderBy: [{ name: ASC }], limit: 1) {
        items {
          name
        }
      }
    }
  }
`;

/** `undefined` without a usable group, or while the project is not read. */
export const defaultResourceGroupNameOf = (
  data: defaultResourceGroupQuery$data | null | undefined,
): string | undefined =>
  data?.project?.defaults?.items[0]?.name ??
  data?.project?.firsts?.items[0]?.name;
