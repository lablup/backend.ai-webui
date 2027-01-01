/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ProjectResourceGroupNameSelectPaginatedQuery } from '../../__generated__/ProjectResourceGroupNameSelectPaginatedQuery.graphql';
import type { defaultResourceGroupQuery } from '../../__generated__/defaultResourceGroupQuery.graphql';
import {
  DEFAULT_RESOURCE_GROUP_QUERY,
  defaultResourceGroupNameOf,
} from '../../helper/defaultResourceGroup';
import { useResourceGroupIdByName } from '../../hooks/useSessionResourcePresets';
import {
  BAIComplexSelect,
  useDebouncedDeferredValue,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type ResourceGroupItem = NonNullable<
  ProjectResourceGroupNameSelectPaginatedQuery['response']['project']
>['usableResourceGroups']['items'][number];

const PAGE_SIZE = 20;

interface ProjectResourceGroupNameSelectProps {
  projectId: string;
  /** Picks the project's default resource group (or its first) while no value is set. */
  autoSelectDefault: boolean;
  /**
   * Clears a value the project cannot use. Without it, a value is cleared only
   * when the project has no group of that name.
   */
  usableOnly: boolean;
  /** The resource group name. Injected by `Form.Item`. */
  value?: string;
  /** Injected by `Form.Item`. */
  onChange?: (value: string | undefined) => void;
}

/**
 * The resource groups a session of the project may be created in, for a form
 * that keeps the resource group by name.
 */
const ProjectResourceGroupNameSelect: React.FC<
  ProjectResourceGroupNameSelectProps
> = ({ projectId, autoSelectDefault, usableOnly, value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const deferredOpen = useDeferredValue(open);
  const [searchStr, setSearchStr] = useState<string>('');
  const debouncedSearchStr = useDebouncedDeferredValue(searchStr);

  const valueId = useResourceGroupIdByName({
    projectId,
    resourceGroupName: value,
    usableOnly,
  });
  const defaultData = useLazyLoadQuery<defaultResourceGroupQuery>(
    DEFAULT_RESOURCE_GROUP_QUERY,
    { projectId, skip: !autoSelectDefault || !!value },
    { fetchPolicy: 'store-or-network' },
  );
  const defaultName = defaultResourceGroupNameOf(defaultData);

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<
      ProjectResourceGroupNameSelectPaginatedQuery,
      ResourceGroupItem
    >(
      graphql`
        query ProjectResourceGroupNameSelectPaginatedQuery(
          $projectId: UUID!
          $offset: Int!
          $limit: Int!
          $filter: ResourceGroupFilter
        ) {
          project(id: $projectId) {
            usableResourceGroups(
              offset: $offset
              limit: $limit
              filter: $filter
              orderBy: [{ name: ASC }]
            ) {
              totalCount
              items {
                id
                name
              }
            }
          }
        }
      `,
      { limit: PAGE_SIZE },
      {
        projectId,
        filter: debouncedSearchStr
          ? { name: { iContains: debouncedSearchStr } }
          : null,
      },
      { fetchPolicy: deferredOpen ? 'network-only' : 'store-only' },
      { getPage: (r) => r.project?.usableResourceGroups },
    );

  const commit = (next: string | undefined) => {
    startTransition(() => {
      onChange?.(next);
    });
  };
  const syncValue = useEffectEvent(() => {
    if (value) {
      // A name the server says no group has is cleared; `undefined` is unknown.
      if (valueId === null) commit(undefined);
    } else if (autoSelectDefault && defaultName) {
      commit(defaultName);
    }
  });
  useEffect(() => {
    syncValue();
  }, [value, valueId, defaultName, autoSelectDefault]);

  return (
    <BAIComplexSelect
      label={t('session.ResourceGroup')}
      isLabelHidden
      placeholder={t('session.launcher.SelectResourceGroup')}
      isLoading={
        isPending || (open && !deferredOpen) || searchStr !== debouncedSearchStr
      }
      isLoadingNext={isLoadingNext}
      // A closed list reads the store only, which may lack this field.
      total={result.project?.usableResourceGroups?.totalCount}
      options={_.map(paginationData, (item) => ({
        value: item.name,
        label: item.name,
      }))}
      value={value ? { label: value, value } : null}
      onChange={(next) => {
        commit(_.castArray(next ?? [])[0]?.value);
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setOpen}
      endReached={loadNext}
    />
  );
};

export default ProjectResourceGroupNameSelect;
