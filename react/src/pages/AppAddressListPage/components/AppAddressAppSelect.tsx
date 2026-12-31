/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressAppSelectQuery } from '../../../__generated__/AppAddressAppSelectQuery.graphql';
import { useAppTargetNames } from '../hooks/useAppTargetNames';
import { useAppUpdatePermissions } from '../hooks/useAppUpdatePermissions';
import {
  BAIComplexSelect,
  BAIFlex,
  BAIText,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

type App = NonNullable<
  AppAddressAppSelectQuery['response']['project']
>['ingresses']['items'][number];

export interface AppAddressAppSelectProps {
  projectId: string;
  /** The ingress ID, injected by `Form.Item`. */
  value?: string;
  onChange?: (value: string | undefined) => void;
}

const AppAddressAppSelect: React.FC<AppAddressAppSelectProps> = ({
  projectId,
  value,
  onChange,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();

  // The server cannot search apps by name, so the list has no search.
  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<AppAddressAppSelectQuery, App>(
      graphql`
        query AppAddressAppSelectQuery(
          $projectId: UUID!
          $limit: Int!
          $offset: Int!
        ) {
          project(id: $projectId) {
            ingresses(
              limit: $limit
              offset: $offset
              orderBy: [{ createdAt: DESC }]
            ) {
              totalCount
              items {
                id
                entityId
                targetEntityType
                targetEntityId
                appName
                targetPort
                frontends {
                  url
                  state
                }
              }
            }
          }
        }
      `,
      { limit: 10 },
      { projectId },
      { fetchPolicy: 'network-only' },
      { getPage: (r) => r.project?.ingresses },
    );

  // `null` when the server refuses the read, which is not an empty list.
  const page = result.project?.ingresses;
  const apps = paginationData ?? [];
  const { names } = useAppTargetNames(
    projectId,
    apps.map((app) => ({
      entityType: app.targetEntityType,
      entityId: app.targetEntityId,
    })),
  );
  const answer = useAppUpdatePermissions(
    _.sortBy(_.map(apps, 'entityId')) as string[],
    { onlyNew: true },
  );

  const options = apps.map((app) => ({
    value: app.entityId,
    label: _.compact([
      names?.[app.targetEntityId] ?? app.targetEntityId,
      app.targetEntityType !== 'deployment'
        ? app.appName
        : app.targetPort === null
          ? t('appAddress.FirstPortOfRevision')
          : t('appAddress.PortNumber', { port: app.targetPort }),
    ]).join(', '),
    description:
      _.reject(app.frontends, { state: 'RELEASING' })[0]?.url ??
      t('ingressGatewayGroup.NoAddress'),
    // No reason is given before the permission is known.
    disabled: !answer?.asked.includes(app.entityId)
      ? true
      : answer.updatable.includes(app.entityId)
        ? false
        : { reason: t('appAddress.NoUpdateOnApp') },
  }));

  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      <BAIComplexSelect
        {...selectProps}
        label={t('appAddress.App')}
        isLabelHidden
        hasSearch={false}
        options={options}
        value={_.find(options, { value }) ?? null}
        onChange={(next) =>
          onChange?.(Array.isArray(next) ? undefined : next?.value)
        }
        total={page?.totalCount ?? 0}
        isLoadingNext={isLoadingNext}
        endReached={loadNext}
      />
      {!page ? (
        <BAIText type="danger">{t('appAddress.AppsUnreadable')}</BAIText>
      ) : page.totalCount === 0 ? (
        <BAIText type="warning">{t('appAddress.NoAppToIssueFor')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default AppAddressAppSelect;
