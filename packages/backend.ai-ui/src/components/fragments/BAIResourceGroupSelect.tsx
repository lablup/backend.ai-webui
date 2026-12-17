import {
  AdminResourceGroupFilter,
  BAIResourceGroupSelectQuery,
} from '../../__generated__/BAIResourceGroupSelectQuery.graphql';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAISelect, { BAISelectProps } from '../BAISelect';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type BAIResourceGroupFilter = Pick<
  AdminResourceGroupFilter,
  'isActive' | 'isPublic'
>;

/**
 * Every resource group at admin scope, ordered by name. Runs the same query
 * as `BAIResourceGroupSelect`, so a parent that needs the list before render
 * (to pick a default, say) shares one request with the select when both
 * receive the same `filter`.
 */
export const useAdminResourceGroups = (
  filter?: BAIResourceGroupFilter | null,
) => {
  'use memo';
  const { adminResourceGroups } = useLazyLoadQuery<BAIResourceGroupSelectQuery>(
    graphql`
      query BAIResourceGroupSelectQuery($filter: AdminResourceGroupFilter) {
        adminResourceGroups(
          filter: $filter
          orderBy: [{ name: ASC }]
          limit: 100
        ) {
          items {
            id
            entityId
            name
          }
        }
      }
    `,
    { filter: filter ?? null },
  );
  return adminResourceGroups?.items ?? [];
};

/** The names of `useAdminResourceGroups`. */
export const useResourceGroupNames = (filter?: BAIResourceGroupFilter | null) =>
  _.map(useAdminResourceGroups(filter), 'name');

/** The value is the resource group `entityId` (UUID). */
export interface BAIResourceGroupSelectProps extends Omit<
  BAISelectProps,
  'options'
> {
  /** Narrows the admin-scope list; omit to list every resource group. */
  filter?: BAIResourceGroupFilter | null;
}

const BAIResourceGroupSelect = ({
  filter,
  ...selectProps
}: BAIResourceGroupSelectProps) => {
  'use memo';
  const { t } = useBAIi18n();
  const resourceGroups = useAdminResourceGroups(filter);

  return (
    <BAISelect
      options={_.map(resourceGroups, (resourceGroup) => ({
        label: resourceGroup.name,
        value: resourceGroup.entityId,
        resourceGroup: resourceGroup.name,
      }))}
      showSearch
      placeholder={t('comp:BAIResourceGroupSelect.SelectResourceGroup')}
      {...selectProps}
    />
  );
};

export default BAIResourceGroupSelect;
