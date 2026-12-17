/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { resourceRegistryAuditLogQuery } from '../../__generated__/resourceRegistryAuditLogQuery.graphql';
import type { resourceRegistryDeploymentQuery } from '../../__generated__/resourceRegistryDeploymentQuery.graphql';
import type { resourceRegistrySessionQuery } from '../../__generated__/resourceRegistrySessionQuery.graphql';
import type { resourceRegistryVfolderQuery } from '../../__generated__/resourceRegistryVfolderQuery.graphql';
import { convertToV2OrderBy } from '../../helper';
import FolderLink from '../FolderLink';
import { auditEntityTypeLabels } from './chartSources';
import { AUDIT_LOG_STATUSES } from './memberCards/memberCardData';
import { readPrimary, type CaughtValue } from './panelPermission';
import { getSessionGraphQLFilterProperties } from './sessionFilterProperties';
import { AUDIT_ENTITY_TYPES } from './superadminCards/superadminCardData';
import type {
  PanelDescriptor,
  ResourceConfig,
  ResourceConnectionResult,
  ResourceKey,
  ResourceQueryArgs,
} from './types';
import { Badge } from '@lablup/ui-common/Badge';
import {
  badgeVariantForStatus,
  toV2GraphQLFilter,
  type GraphQLFilter,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import * as _ from 'lodash-es';
import { graphql } from 'react-relay';
import type { OperationType } from 'relay-runtime';

/**
 * One statically-compiled query per resource (Relay is compile-time). Adding a
 * resource = one entry here; the generic panel needs no per-resource code.
 * `session`, `deployment` and `auditLog` render the list pages' own table
 * components over their fragments; `vfolder` is superadmin-only via `minRole`.
 *
 * This is the REGULAR-USER dashboard, so admin-shaped data sources (users, and
 * anything else scoped to operating the cluster) do not belong here — they are
 * for the separate admin dashboard.
 * Every resource uses offset pagination (`limit`+`offset`) per
 * .claude/rules/graphql-pagination.md.
 */

type SessionNode = NonNullable<
  CaughtValue<resourceRegistrySessionQuery['response']['scopedSessions']>
>['items'][number];
type DeploymentNode = NonNullable<
  CaughtValue<resourceRegistryDeploymentQuery['response']['scopedDeployments']>
>['items'][number];
type VfolderNode = NonNullable<
  CaughtValue<resourceRegistryVfolderQuery['response']['scopedVFolders']>
>['items'][number];

/** `AuditLogOperation` of the v2 schema. */
const AUDIT_LOG_OPERATIONS = [
  'CREATE',
  'GET',
  'SEARCH',
  'UPDATE',
  'DELETE',
  'RESTORE',
  'PURGE',
] as const;

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format('lll') : '-';

/** The `scoped*` scope of a card: the viewer's own rows, else the page's project, else the current domain. */
const searchScopeOf = ({
  ownerId,
  projectId,
  domainId,
}: Pick<ResourceQueryArgs, 'ownerId' | 'projectId' | 'domainId'>) =>
  ownerId
    ? { userIds: [ownerId] }
    : projectId
      ? { projectIds: [projectId] }
      : { domainIds: [domainId] };

/** The panel's condition as a v2 filter; a string saved before the filters became objects reads none. */
const filterObjectOf = (
  filter: ResourceQueryArgs['filter'],
): GraphQLFilter | undefined =>
  typeof filter === 'string' ? undefined : toV2GraphQLFilter(filter);

// Offset-pagination variables shared by the scoped connections.
const makeOffsetVariables =
  <Q extends OperationType>(): ResourceConfig<Q, unknown>['buildVariables'] =>
  (args: ResourceQueryArgs) =>
    ({
      scope: searchScopeOf(args),
      filter: filterObjectOf(args.filter),
      orderBy: convertToV2OrderBy(args.order ?? null),
      limit: args.limit,
      offset: args.offset,
    }) as Q['variables'];

// Normalize an offset page ({ totalCount, items }) to the panel's rows.
const selectOffsetPage = <T extends Record<string, any>>(
  page: { totalCount: number; items: ReadonlyArray<T> } | null | undefined,
): ResourceConnectionResult<T> | null =>
  page ? { count: page.totalCount, nodes: page.items } : null;

/**
 * A legacy session minilang filter narrowed to resource groups; undefined when
 * neither is set. Only the session resource grid, which still reads the
 * legacy list, uses it.
 */
export const withResourceGroupClause = (
  filter: string | null | undefined,
  resourceGroups: ReadonlyArray<string> | null | undefined,
): string | undefined => {
  const clause = resourceGroups?.length
    ? resourceGroups
        .map((name) => `scaling_group == ${JSON.stringify(name)}`)
        .join(' | ')
    : '';
  if (!clause) return filter || undefined;
  return filter ? `(${filter}) & (${clause})` : clause;
};

const sessionConfig: ResourceConfig<resourceRegistrySessionQuery, SessionNode> =
  {
    key: 'session',
    labelKey: 'webui.menu.Sessions',
    defaultOrder: '-createdAt',
    kind: 'sessionNodes',
    query: graphql`
      query resourceRegistrySessionQuery(
        $scope: SessionScope!
        $filter: ScopedSessionFilter
        $orderBy: [SessionOrderBy!]
        $limit: Int
        $offset: Int
      ) {
        scopedSessions(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            ...BAISessionNodesV2Fragment
          }
        }
      }
    `,
    getFilterProperties: getSessionGraphQLFilterProperties,
    supportsResourceGroup: true,
    buildVariables: ({
      filter,
      order,
      limit,
      offset,
      projectId,
      resourceGroups,
      ownerId,
      domainId,
    }) => ({
      scope: searchScopeOf({ ownerId, projectId, domainId }),
      filter: {
        ...filterObjectOf(filter),
        // The viewer's own sessions of the page's project.
        ...(ownerId && projectId ? { projectId: { equals: projectId } } : {}),
        ...(resourceGroups?.length
          ? { resourceGroupId: { in: [...resourceGroups] } }
          : {}),
      },
      orderBy: convertToV2OrderBy(order ?? '-createdAt'),
      limit,
      offset,
    }),
    selectConnection: (data) =>
      selectOffsetPage(readPrimary(data.scopedSessions)),
  };

const deploymentConfig: ResourceConfig<
  resourceRegistryDeploymentQuery,
  DeploymentNode
> = {
  key: 'deployment',
  labelKey: 'webui.menu.Deployments',
  defaultOrder: '-createdAt',
  kind: 'deploymentNodes',
  // The member page reads the viewer's own deployments in its project, as the
  // user-facing DeploymentListPage does; admin pages read the project or domain.
  query: graphql`
    query resourceRegistryDeploymentQuery(
      $scope: DeploymentScope!
      $filter: ScopedDeploymentFilter
      $orderBy: [DeploymentOrderBy!]
      $limit: Int
      $offset: Int
    ) {
      scopedDeployments(
        scope: $scope
        filter: $filter
        orderBy: $orderBy
        limit: $limit
        offset: $offset
      ) @catch(to: RESULT) {
        totalCount
        items {
          entityId
          ...BAIModelDeploymentNodesFragment
        }
      }
    }
  `,
  // Same properties the user-facing deployments page offers.
  getFilterProperties: (t) => [
    { key: 'name', propertyLabel: t('deployment.filter.Name'), type: 'string' },
    {
      key: 'url',
      propertyLabel: t('deployment.filter.EndpointUrl'),
      type: 'string',
    },
    {
      key: 'openToPublic',
      propertyLabel: t('deployment.filter.OpenToPublic'),
      type: 'boolean',
    },
  ],
  supportsResourceGroup: true,
  buildVariables: ({
    filter,
    order,
    limit,
    offset,
    projectId,
    resourceGroups,
    ownerId,
    domainId,
  }) => ({
    scope: searchScopeOf({ ownerId, projectId, domainId }),
    filter: {
      ...filterObjectOf(filter),
      ...(projectId ? { projectId: { equals: projectId } } : {}),
      ...(resourceGroups?.length
        ? { resourceGroupId: { in: [...resourceGroups] } }
        : {}),
    },
    orderBy: convertToV2OrderBy(order ?? null),
    limit,
    offset,
  }),
  selectConnection: (data) =>
    selectOffsetPage(readPrimary(data.scopedDeployments)),
};

const vfolderConfig: ResourceConfig<resourceRegistryVfolderQuery, VfolderNode> =
  {
    key: 'vfolder',
    labelKey: 'webui.menu.Data&Storage',
    defaultOrder: '-createdAt',
    minRole: 'superadmin',
    query: graphql`
      query resourceRegistryVfolderQuery(
        $scope: VFolderScope!
        $filter: ScopedVFolderFilter
        $orderBy: [VFolderOrderBy!]
        $limit: Int
        $offset: Int
      ) {
        scopedVFolders(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            usageMode
            state
            createdAt
            storageVolumeId
            storageVolume {
              entityId
              name
            }
          }
        }
      }
    `,
    getFilterProperties: (t, context) => [
      { key: 'name', propertyLabel: t('data.folders.Name'), type: 'string' },
      {
        // Picked from the storage volumes, never typed: the filter sends the volume id.
        key: 'storageVolumeId',
        propertyLabel: t('data.folders.Location'),
        type: 'enum',
        strictSelection: true,
        options: (context?.storageVolumes ?? []).map((volume) => ({
          value: volume.entityId,
          label: volume.name,
        })),
      },
    ],
    getColumns: (t, options) => [
      {
        key: 'name',
        dataIndex: 'name',
        title: t('data.folders.Name'),
        sorter: true,
        // The name opens the folder explorer, as on the Data page.
        render: (_value, record) =>
          options?.disableNavigation ? (
            record.name
          ) : (
            <FolderLink folderId={record.entityId} folderName={record.name} />
          ),
      },
      {
        key: 'storageVolume',
        dataIndex: 'storageVolume',
        title: t('data.folders.Location'),
        render: (_value, record) => record.storageVolume?.name ?? '-',
      },
      {
        key: 'state',
        dataIndex: 'state',
        title: t('general.Status'),
        sorter: true,
        minWidth: 140,
        render: (_value, record) => (
          <Badge
            label={record.state}
            variant={badgeVariantForStatus('vfolder', record.state)}
          />
        ),
      },
      {
        key: 'createdAt',
        dataIndex: 'createdAt',
        title: t('general.CreatedAt'),
        sorter: true,
        render: (_value, record) => formatDate(record.createdAt),
      },
    ],
    buildVariables: makeOffsetVariables<resourceRegistryVfolderQuery>(),
    selectConnection: (data) =>
      selectOffsetPage(readPrimary(data.scopedVFolders)),
  };

/** The audit log source's query on the superadmin page, which reads every record (`isClusterAuditScope`). */
export const auditLogClusterQuery = graphql`
  query resourceRegistryAuditLogClusterQuery(
    $filter: AdminAuditLogFilter
    $limit: Int
    $offset: Int
  ) {
    scopedAuditLogs: adminAuditLogs(
      filter: $filter
      limit: $limit
      offset: $offset
    ) @catch(to: RESULT) {
      totalCount
      items {
        id
        triggeredBy
        ...BAIAuditLogNodesFragment
      }
    }
  }
`;

// Rows render through BAIAuditLogNodes (`kind: 'auditLogNodes'`), so no columns here.
// The audit log reads come newest first only: there is no `orderBy`.
const auditLogConfig: ResourceConfig<resourceRegistryAuditLogQuery, unknown> = {
  key: 'auditLog',
  labelKey: 'auditLog.AuditLog',
  defaultOrder: '-createdAt',
  kind: 'auditLogNodes',
  query: graphql`
    query resourceRegistryAuditLogQuery(
      $target: AuditLogTargetInput!
      $filter: ScopedAuditLogFilter
      $limit: Int
      $offset: Int
    ) {
      scopedAuditLogs(
        target: $target
        filter: $filter
        limit: $limit
        offset: $offset
      ) @catch(to: RESULT) {
        totalCount
        items {
          id
          triggeredBy
          ...BAIAuditLogNodesFragment
        }
      }
    }
  `,
  getFilterProperties: (t, context) => [
    {
      key: 'entityType',
      propertyLabel: t('dashboard.card.EntityType'),
      type: 'enum',
      // Picked, never typed: the table shows translated labels, and a typed
      // label would be sent as the value.
      strictSelection: true,
      options: (() => {
        const types = _.uniq([
          ...(context?.entityTypes ?? []),
          ...AUDIT_ENTITY_TYPES,
        ]);
        const labels = auditEntityTypeLabels(t, types);
        return _.sortBy(
          types.map((type) => ({ value: type, label: labels[type] })),
          (option) => option.label,
        );
      })(),
    },
    {
      key: 'status',
      propertyLabel: t('auditLog.Result'),
      type: 'enum',
      strictSelection: true,
      options: AUDIT_LOG_STATUSES.map(([status, labelKey]) => ({
        value: status,
        label: t(labelKey),
      })),
    },
    {
      key: 'actionName',
      propertyLabel: t('auditLog.Action'),
      type: 'string',
    },
    {
      key: 'operation',
      propertyLabel: t('auditLog.Operation'),
      type: 'enum',
      strictSelection: true,
      options: AUDIT_LOG_OPERATIONS.map((operation) => ({
        value: operation,
        label: operation,
      })),
    },
  ],
  // The scope comes from `useAuditLogQueryScope` only, so no caller can fall back to a narrower one.
  buildVariables: ({ filter, limit, offset, auditScope }) => {
    if (!auditScope) throw new Error('This page has no audit log scope yet');
    return {
      // The cluster scope reads `auditLogClusterQuery`, which takes no target.
      target: auditScope.kind === 'target' ? auditScope.target : {},
      filter: filterObjectOf(filter),
      limit,
      offset,
    };
  },
  selectConnection: (data) =>
    selectOffsetPage(readPrimary(data.scopedAuditLogs)),
};

export const resourceRegistry: {
  [K in ResourceKey]: ResourceConfig<any, any>;
} = {
  session: sessionConfig,
  deployment: deploymentConfig,
  vfolder: vfolderConfig,
  auditLog: auditLogConfig,
};

export const resourceKeys = Object.keys(resourceRegistry) as ResourceKey[];

/** Resources the given role may query (schema-enforced minRole). */
export const availableResourceKeys = (
  userRole: string | undefined,
): ResourceKey[] =>
  resourceKeys.filter((key) => {
    const minRole = resourceRegistry[key].minRole;
    if (!minRole) return true;
    if (minRole === 'superadmin') return userRole === 'superadmin';
    return userRole === 'superadmin' || userRole === 'admin';
  });

export const resolvePanelTitle = (
  descriptor: PanelDescriptor,
  t: TFunction,
): string => {
  if (descriptor.title) return descriptor.title;
  const config = resourceRegistry[descriptor.resourceType];
  return config ? t(config.labelKey) : descriptor.resourceType;
};
