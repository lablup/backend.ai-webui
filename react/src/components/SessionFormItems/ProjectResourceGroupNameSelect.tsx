/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ProjectResourceGroupNameSelectDefaultQuery } from '../../__generated__/ProjectResourceGroupNameSelectDefaultQuery.graphql';
import type { ProjectResourceGroupNameSelectNameQuery } from '../../__generated__/ProjectResourceGroupNameSelectNameQuery.graphql';
import { App } from '../../app-shim';
import { useResourceGroupIdByName } from '../../hooks/useSessionResourcePresets';
import { BAIScopedResourceGroupSelect } from 'backend.ai-ui';
import { useEffect, useEffectEvent, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

interface ProjectResourceGroupNameSelectProps {
  projectId: string;
  /** Picks the project's default resource group (or its first) while no value is set. */
  autoSelectDefault: boolean;
  /** The resource group name. Injected by `Form.Item`. */
  value?: string;
  /** Injected by `Form.Item`. */
  onChange?: (value: string | undefined) => void;
}

/**
 * `BAIScopedResourceGroupSelect` for a form that keeps the resource group by
 * name: the select's UUID is mapped to the name and back.
 */
const ProjectResourceGroupNameSelect: React.FC<
  ProjectResourceGroupNameSelectProps
> = ({ projectId, autoSelectDefault, value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const app = App.useApp();
  const relayEnv = useRelayEnvironment();
  const [isPending, startTransition] = useTransition();
  const valueId = useResourceGroupIdByName({
    projectId,
    resourceGroupName: value,
  });
  const { defaults, firsts } =
    useLazyLoadQuery<ProjectResourceGroupNameSelectDefaultQuery>(
      graphql`
        query ProjectResourceGroupNameSelectDefaultQuery(
          $projectIds: [UUID!]!
          $skip: Boolean!
        ) {
          defaults: scopedResourceGroups(
            scope: { projectIds: $projectIds }
            filter: { isActive: true, isDefault: true }
            limit: 1
          ) @skip(if: $skip) {
            items {
              name
            }
          }
          firsts: scopedResourceGroups(
            scope: { projectIds: $projectIds }
            filter: { isActive: true }
            orderBy: [{ name: ASC }]
            limit: 1
          ) @skip(if: $skip) {
            items {
              name
            }
          }
        }
      `,
      { projectIds: [projectId], skip: !autoSelectDefault || !!value },
      { fetchPolicy: 'store-or-network' },
    );
  const defaultName = defaults?.items[0]?.name ?? firsts?.items[0]?.name;

  const commit = (next: string | undefined) => {
    startTransition(() => {
      onChange?.(next);
    });
  };
  const syncValue = useEffectEvent(() => {
    if (value) {
      // A name that none of the project's groups has is cleared.
      if (!valueId) commit(undefined);
    } else if (autoSelectDefault && defaultName) {
      commit(defaultName);
    }
  });
  useEffect(() => {
    syncValue();
  }, [value, valueId, defaultName, autoSelectDefault]);

  return (
    <BAIScopedResourceGroupSelect
      label={t('session.ResourceGroup')}
      isLabelHidden
      scope={{ projectIds: [projectId] }}
      filter={{ isActive: true }}
      isLoading={isPending}
      value={valueId ?? null}
      onChange={(next) => {
        const id = Array.isArray(next) ? next[0] : next;
        if (!id) {
          commit(undefined);
          return;
        }
        fetchQuery<ProjectResourceGroupNameSelectNameQuery>(
          relayEnv,
          graphql`
            query ProjectResourceGroupNameSelectNameQuery(
              $projectIds: [UUID!]!
              $id: UUID!
            ) {
              scopedResourceGroups(
                scope: { projectIds: $projectIds }
                filter: { entityId: { equals: $id } }
                limit: 1
              ) {
                items {
                  name
                }
              }
            }
          `,
          { projectIds: [projectId], id },
        )
          .toPromise()
          .then((data) => commit(data?.scopedResourceGroups.items[0]?.name))
          .catch(() => {
            app.message.error(t('error.UnexpectedError'));
          });
      }}
    />
  );
};

export default ProjectResourceGroupNameSelect;
