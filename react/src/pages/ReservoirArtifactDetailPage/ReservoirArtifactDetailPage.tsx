/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ImportArtifactRevisionToFolderModalArtifactRevisionFragment$key } from '../../__generated__/ImportArtifactRevisionToFolderModalArtifactRevisionFragment.graphql';
import {
  ArtifactRevisionFilter,
  ArtifactRevisionOrderBy,
  ReservoirArtifactDetailPageQuery,
  ReservoirArtifactDetailPageQuery$data,
} from '../../__generated__/ReservoirArtifactDetailPageQuery.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useArtifactTaskNotifications } from '../ReservoirPage/useArtifactTaskNotifications';
import ImportArtifactRevisionToFolderButton from './components/ImportArtifactRevisionToFolderButton';
import ImportArtifactRevisionToFolderModal from './components/ImportArtifactRevisionToFolderModal';
import { Button } from '@lablup/ui-common/Button';
import { Heading } from '@lablup/ui-common/Heading';
import { Link } from '@lablup/ui-common/Link';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  ArtifactRevision,
  ARTIFACT_REVISION_STATES,
  BAIArtifactRevisionDeleteButton,
  BAIArtifactRevisionDownloadButton,
  BAIArtifactRevisionTable,
  BAIArtifactTypeToken,
  BAICard,
  BAIColumnType,
  BAIDeleteArtifactRevisionsModal,
  BAIDeleteArtifactRevisionsModalArtifactRevisionFragmentKey,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIImportArtifactModal,
  BAIImportArtifactModalArtifactRevisionFragmentKey,
  BAIMetadataList,
  BAIPullingArtifactRevisionAlert,
  BAIText,
  convertToDecimalUnit,
  getArtifactSource,
  isArtifactRevisionImportable,
  isArtifactRevisionInTransition,
  useIsLabelableEntityType,
  useStatusPolling,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import * as _ from 'lodash-es';
import { Download } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useParams } from 'react-router-dom';

dayjs.extend(relativeTime);

const REVISION_ORDER_FIELDS = [
  'version',
  'state',
  'sizeBytes',
  'updatedAt',
] as const;

type RevisionNode = NonNullable<
  ReservoirArtifactDetailPageQuery$data['artifact']
>['revisions']['items'][number];

const ReservoirArtifactDetailPage = () => {
  'use memo';
  const { token } = useTheme();
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('artifact');
  const { notifyPullingRevisions, notifyImportingRevisionsToFolder } =
    useArtifactTaskNotifications();

  const { artifactId } = useParams<{ artifactId: string }>();

  const [selectedRevisionIdList, setSelectedRevisionIdList] = useState<
    {
      id: string;
      data: RevisionNode;
    }[]
  >([]);
  const [selectedDeleteRevisions, setSelectedDeleteRevisions] =
    useState<BAIDeleteArtifactRevisionsModalArtifactRevisionFragmentKey>([]);
  const [selectedRevisions, setSelectedRevisions] =
    useState<BAIImportArtifactModalArtifactRevisionFragmentKey>([]);
  const [selectedImportRevisions, setSelectedImportRevisions] =
    useState<ImportArtifactRevisionToFolderModalArtifactRevisionFragment$key>(
      [],
    );
  const {
    variables,
    queryOptions,
    order,
    setOrder,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<
    ArtifactRevisionFilter,
    ArtifactRevisionOrderBy
  >({
    pageSize: 10,
    order: '-version',
    orderFields: REVISION_ORDER_FIELDS,
  });

  const queryVariables = {
    id: artifactId ?? '',
    ...variables,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { artifact, modelStoreProjects } =
    useLazyLoadQuery<ReservoirArtifactDetailPageQuery>(
      graphql`
        query ReservoirArtifactDetailPageQuery(
          $id: UUID!
          $offset: Int!
          $limit: Int!
          $filter: ArtifactRevisionFilter
          $orderBy: [ArtifactRevisionOrderBy!]
        ) {
          artifact(id: $id) {
            id
            entityId
            name
            ...BAIArtifactTypeTokenFragment
            description
            sourceRegistryType
            registry {
              name
              type
              url
            }
            updatedAt
            pullingRevisions: revisions(
              filter: { state: { equals: PULLING } }
              orderBy: [{ version: DESC }, { updatedAt: DESC }]
              limit: 50
            ) {
              totalCount
              items {
                id
                state
                desiredState
                ...BAIPullingArtifactRevisionAlertFragment
              }
            }
            latestVersion: revisions(
              limit: 1
              orderBy: [{ version: DESC }, { updatedAt: DESC }]
            ) {
              items {
                id
                sizeBytes
                version
                state
                desiredState
                ...BAIImportArtifactModalArtifactRevisionFragment
                ...BAIArtifactRevisionTableLatestRevisionFragment
              }
            }
            revisions(
              offset: $offset
              limit: $limit
              orderBy: $orderBy
              filter: $filter
            ) {
              totalCount
              items {
                id
                state
                desiredState
                ...BAIArtifactRevisionTableArtifactRevisionFragment
                ...BAIImportArtifactModalArtifactRevisionFragment
                ...BAIDeleteArtifactRevisionsModalArtifactRevisionFragment
                ...BAIArtifactRevisionDeleteButtonFragment
                ...BAIArtifactRevisionDownloadButtonFragment
                ...ImportArtifactRevisionToFolderButtonFragment
                ...ImportArtifactRevisionToFolderModalArtifactRevisionFragment
              }
            }
            ...BAIImportArtifactModalArtifactFragment
            ...BAIDeleteArtifactRevisionsModalArtifactFragment
          }
          modelStoreProjects: adminProjects(
            filter: { type: { equals: MODEL_STORE } }
            limit: 100
          ) {
            items {
              ...ImportArtifactRevisionToFolderModalModelStoreProjectsFragment
            }
          }
        }
      `,
      deferredQueryVariables,
      queryOptions,
    );

  // The revisions that are working are read by `nodes(ids)`, and the whole
  // page again every 30 s.
  const transitionIds = [
    ...(artifact?.revisions.items ?? []),
    ...(artifact?.latestVersion.items ?? []),
    ...(artifact?.pullingRevisions.items ?? []),
  ]
    .filter(isArtifactRevisionInTransition)
    .map((revision) => revision.id);
  useStatusPolling({
    nodesQuery: graphql`
      query ReservoirArtifactDetailPageRevisionStatesQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ...BAIArtifactStatusBadgeFragment @alias(as: "statusBadge")
          ...BAIPullingArtifactRevisionAlertFragment @alias(as: "pullingAlert")
        }
      }
    `,
    transitionIds: Array.from(new Set(transitionIds)),
    onStableTick: updateFetchKey,
  });

  const latestArtifact = artifact?.latestVersion.items[0];
  const pullingArtifacts = artifact?.pullingRevisions.items ?? [];
  const source = getArtifactSource({
    sourceRegistryType: artifact?.sourceRegistryType,
    registry: artifact?.registry,
  });

  // Custom column for artifact revision table
  const controlColumn: BAIColumnType<ArtifactRevision> = {
    key: 'control',
    title: t('general.Control'),
    fixed: true,
    required: true,
    render: (__, record) => {
      const state = record.state;

      return (
        // The three antd `Tooltip` wrappers are gone: all three buttons are
        // `BAIButton`-shaped, and `BAIButton` now forwards `title` to Astryx's
        // own `tooltip` AND uses it as the icon-only accessible name. The
        // delete button already passed `title` — so it had the string twice.
        <BAIFlex gap={'xs'}>
          <BAIArtifactRevisionDownloadButton
            size="small"
            title={t('reservoirPage.PullThisVersion')}
            revisionsFrgmt={[record]}
            loading={state === 'PULLING' || state === 'VERIFYING'}
            onClick={() => {
              const revision = artifact?.revisions.items.find(
                (item) => item.id === record.id,
              );
              if (revision) setSelectedRevisions([revision]);
            }}
          />
          <ImportArtifactRevisionToFolderButton
            size="small"
            title={t('importArtifactRevisionToFolderModal.ImportToFolder')}
            revisionsFrgmt={_.filter(
              artifact?.revisions.items,
              (item) => item.id === record.id,
            )}
            onClick={() => {
              const revision = artifact?.revisions.items.find(
                (item) => item.id === record.id,
              );
              if (revision) setSelectedImportRevisions([revision]);
            }}
          />
          <BAIArtifactRevisionDeleteButton
            size="small"
            title={t('reservoirPage.RemoveThisVersion')}
            revisionsFrgmt={[record]}
            onClick={() => {
              const revision = artifact?.revisions.items.find(
                (item) => item.id === record.id,
              );
              if (revision) setSelectedDeleteRevisions([revision]);
            }}
          />
        </BAIFlex>
      );
    },
  };

  return (
    <div>
      <BAIFlex
        align="center"
        style={{ marginBottom: token('--spacing-6') }}
        justify="between"
      >
        <BAIFlex align="center" gap="xs">
          {/* `Typography.Title level={3}` -> `Heading level={3}`. The
              `margin: 0` reset goes with antd's heading margins. */}
          <Heading level={3}>{artifact?.name}</Heading>
          {artifact && <BAIArtifactTypeToken artifactTypeFrgmt={artifact} />}
        </BAIFlex>
        <AutoUpdateFetchKeyButton
          settingId="reservoir-artifact-detail"
          value={fetchKey}
          loading={queryOptions.fetchKey !== fetchKey}
          onChange={() => {
            updateFetchKey();
          }}
        />
      </BAIFlex>

      {pullingArtifacts.length > 0 && (
        <BAIFlex
          direction="column"
          gap="sm"
          align="stretch"
          style={{ marginBottom: token('--spacing-5') }}
        >
          {pullingArtifacts.map((frgmt) => (
            <BAIPullingArtifactRevisionAlert
              key={frgmt.id}
              pullingArtifactRevisionFrgmt={frgmt}
              onOk={() => {
                updateFetchKey();
              }}
            />
          ))}
        </BAIFlex>
      )}

      <BAICard
        title={t('reservoirPage.BasicInformation')}
        showDivider
        extra={
          <Button
            variant="primary"
            icon={<Download size={16} />}
            onClick={() => {
              if (!latestArtifact) return;
              setSelectedRevisions([latestArtifact]);
            }}
            isDisabled={
              !latestArtifact ||
              !isArtifactRevisionImportable(latestArtifact.state)
            }
            label={
              latestArtifact
                ? t('reservoirPage.PullLatestVersion', {
                    version: latestArtifact.version,
                  })
                : 'N/A'
            }
          />
        }
        style={{ marginBottom: token('--spacing-5') }}
      >
        {/* antd `Descriptions column={2} bordered` -> `MetadataList
            columns={2}` (MAPPING §4: `bordered` has no destination and is
            DROPPED — Astryx renders label/value pairs, not a table grid).
            PILOT-DECISION: `Descriptions.Item span={2}` (a full-width row) has
            no `MetadataListItem` counterpart either, so the two long fields —
            Last updated and Description — move OUT of the 2-column list into
            their own single-column list below it. That keeps them full width
            without a span mechanism, and keeps the short fields paired. */}
        <BAIMetadataList columns={2}>
          <MetadataListItem label={t('reservoirPage.Name')}>
            {artifact?.name}
          </MetadataListItem>
          <MetadataListItem label={t('reservoirPage.Type')}>
            {artifact && <BAIArtifactTypeToken artifactTypeFrgmt={artifact} />}
          </MetadataListItem>
          <MetadataListItem label={t('reservoirPage.Size')}>
            <BAIText monospace>
              {latestArtifact?.sizeBytes
                ? convertToDecimalUnit(latestArtifact.sizeBytes, 'auto')
                    ?.displayValue
                : 'N/A'}
            </BAIText>
          </MetadataListItem>
          <MetadataListItem label={t('reservoirPage.Source')}>
            {source.name ? (
              // `Typography.Link` with an href -> Astryx `Link` (MAPPING §3.5
              // routes the href-carrying branch there). The explicit
              // `rel="noopener noreferrer"` goes: Astryx merges both tokens
              // automatically for `target="_blank"`.
              source.url ? (
                <Link href={source.url} target="_blank">
                  {source.name}
                </Link>
              ) : (
                <Text>{source.name}</Text>
              )
            ) : (
              'N/A'
            )}
          </MetadataListItem>
          <MetadataListItem label={t('reservoirPage.Registry')}>
            <Text>
              {artifact?.registry
                ? `${artifact.registry.name} (${artifact.registry.url})`
                : 'N/A'}
            </Text>
          </MetadataListItem>
        </BAIMetadataList>
        <BAIMetadataList columns="single">
          <MetadataListItem label={t('reservoirPage.LastUpdated')}>
            {artifact?.updatedAt
              ? dayjs(artifact?.updatedAt).format('lll')
              : 'N/A'}
          </MetadataListItem>
          <MetadataListItem label={t('reservoirPage.Description')}>
            {artifact?.description ? (
              // `Typography.Paragraph` -> `Text as="p" display="block"`.
              <Text as="p" display="block">
                {artifact.description}
              </Text>
            ) : (
              'N/A'
            )}
          </MetadataListItem>
          {isLabelable && artifact && (
            <MetadataListItem label={t('entityLabel.Labels')}>
              <BAIEntityLabelTargetCell
                entityType="artifact"
                entityId={artifact.entityId}
                name={artifact.name}
              />
            </MetadataListItem>
          )}
        </BAIMetadataList>
      </BAICard>

      <BAICard
        title={t('reservoirPage.VersionList')}
        showDivider
        style={{ marginBottom: token('--spacing-5') }}
        styles={{
          body: {
            padding: `${token('--spacing-3')} ${token('--spacing-6')} ${token('--spacing-6')} ${token('--spacing-6')}`,
          },
        }}
      >
        <BAIFlex direction="column" gap={'sm'} align="stretch">
          <BAIFlex align="stretch" justify="between">
            <BAIGraphQLPropertyFilter<ArtifactRevisionFilter>
              maxConditions={1}
              onChange={(value) => setFilter(value)}
              filterProperties={[
                {
                  fixedOperator: 'equals',
                  propertyLabel: t('reservoirPage.Status'),
                  key: 'state',
                  type: 'enum',
                  options: ARTIFACT_REVISION_STATES.map((v) => ({
                    label: v,
                    value: v,
                  })),
                },
                {
                  fixedOperator: 'contains',
                  propertyLabel: t('reservoirPage.Version'),
                  key: 'version',
                  type: 'string',
                },
                {
                  propertyLabel: t('reservoirPage.Size'),
                  key: 'sizeBytes',
                  type: 'number',
                  operators: [
                    'equals',
                    'greaterThan',
                    'greaterThanOrEqual',
                    'lessThan',
                    'lessThanOrEqual',
                  ],
                },
              ]}
            />
            {selectedRevisionIdList.length > 0 ? (
              <BAIFlex gap={'xs'}>
                <Text>{selectedRevisionIdList.length} selected</Text>
                {/* Same as the row control column: the `Tooltip` wrappers fold
                    into each button's own `title` -> Astryx `tooltip`. */}
                <BAIArtifactRevisionDownloadButton
                  type="default"
                  title={t('reservoirPage.PullSelectedVersions')}
                  revisionsFrgmt={selectedRevisionIdList.flatMap(
                    (arr) => arr.data,
                  )}
                  onClick={() => {
                    if (!artifact) return;
                    setSelectedRevisions(
                      selectedRevisionIdList.flatMap((arr) => arr.data),
                    );
                  }}
                />
                <ImportArtifactRevisionToFolderButton
                  type="default"
                  title={t(
                    'importArtifactRevisionToFolderModal.ImportToFolder',
                  )}
                  revisionsFrgmt={selectedRevisionIdList.flatMap(
                    (arr) => arr.data,
                  )}
                  onClick={() => {
                    if (!artifact) return;
                    setSelectedImportRevisions(
                      _.flatMap(selectedRevisionIdList, (arr) => arr.data),
                    );
                  }}
                />
                <BAIArtifactRevisionDeleteButton
                  title={t('reservoirPage.RemoveSelectedVersions')}
                  style={{
                    borderColor: token('--color-border-emphasized'),
                  }}
                  revisionsFrgmt={selectedRevisionIdList.flatMap(
                    (arr) => arr.data,
                  )}
                  onClick={() => {
                    if (!artifact) return;
                    setSelectedDeleteRevisions(
                      selectedRevisionIdList.flatMap((arr) => arr.data),
                    );
                  }}
                />
              </BAIFlex>
            ) : null}
          </BAIFlex>
          <BAIArtifactRevisionTable
            artifactRevisionFrgmt={artifact?.revisions.items ?? []}
            latestRevisionFrgmt={latestArtifact}
            loading={deferredQueryVariables !== queryVariables}
            order={order}
            onChangeOrder={(nextOrder) => setOrder(nextOrder)}
            pagination={{
              current: tablePaginationOption.current,
              pageSize: tablePaginationOption.pageSize,
              total: artifact?.revisions.totalCount ?? 0,
              onChange: (page, pageSize) => {
                if (_.isNumber(page) && _.isNumber(pageSize)) {
                  setTablePaginationOption({
                    current: page,
                    pageSize: pageSize,
                  });
                }
              },
            }}
            onRow={(record) => ({
              onClick: (event) => {
                event.stopPropagation();
                const target = event.target as HTMLElement;
                // skip when clicking buttons or links inside the row
                if (target.closest('button') || target.closest('a')) {
                  return;
                }
                if (!artifact) return;

                const selectedNode = artifact.revisions.items.find(
                  (item) => item.id === record.id,
                );

                if (!selectedNode) return;

                setSelectedRevisionIdList((prev) => {
                  const _filtered = prev.filter((v) => v.id !== record.id);
                  if (_filtered.length === prev.length) {
                    return [...prev, { id: record.id, data: selectedNode }];
                  } else {
                    return _filtered;
                  }
                });
              },
            })}
            rowSelection={{
              type: 'checkbox',
              onChange: (keys) => {
                if (!artifact) return;

                const revisions = artifact.revisions;
                const revisionsIds = revisions.items.map((e) => e.id);

                setSelectedRevisionIdList((prev) => {
                  const _filtered = prev.filter(
                    (v) => !revisionsIds.includes(v.id),
                  );
                  const _selected = revisions.items
                    .filter((e) => keys.includes(e.id))
                    .map((arr) => ({
                      id: arr.id,
                      data: arr,
                    }));
                  return _filtered.concat(_selected);
                });
              },
              selectedRowKeys: selectedRevisionIdList.map((arr) => arr.id),
            }}
            customizeColumns={(baseColumns) => [
              baseColumns[0], // Version
              baseColumns[1], // Status
              controlColumn,
              ...baseColumns.slice(2),
            ]}
          />
        </BAIFlex>
      </BAICard>

      {/* {artifact.dependencies && artifact.dependencies.length > 0 && (
        <BAICard title="Dependencies" style={{ marginBottom: token('--spacing-5') }}>
          <Space wrap>
            {artifact.dependencies.map((dep) => (
              <Tag key={dep} color="default">
                {dep}
              </Tag>
            ))}
          </Space>
        </BAICard>
      )}

      {artifact.tags && artifact.tags.length > 0 && (
        <Card title="Tags">
          <Space wrap>
            {artifact.tags.map((tag) => (
              <Tag key={tag} color="blue">
                {tag}
              </Tag>
            ))}
          </Space>
        </Card>
      )} */}
      <BAIImportArtifactModal
        selectedArtifactFrgmt={artifact ?? null}
        selectedArtifactRevisionFrgmt={selectedRevisions}
        open={!!artifact && !_.isEmpty(selectedRevisions)}
        onOk={(_e, tasks) => {
          setSelectedRevisions([]);
          updateFetchKey();
          notifyPullingRevisions(tasks);
        }}
        onCancel={() => {
          setSelectedRevisions([]);
        }}
      />
      <BAIDeleteArtifactRevisionsModal
        selectedArtifactFrgmt={artifact ?? null}
        selectedArtifactRevisionFrgmt={selectedDeleteRevisions}
        onOk={() => {
          setSelectedDeleteRevisions([]);
        }}
        onCancel={() => {
          setSelectedDeleteRevisions([]);
        }}
        open={!!artifact && !_.isEmpty(selectedDeleteRevisions)}
      />
      <ImportArtifactRevisionToFolderModal
        selectedArtifactRevisionFrgmt={selectedImportRevisions}
        // ADR-0001 (FR-3415): every model-store project is handed to the
        // modal so it can pick the destination in-modal. It used to read the
        // ambient project — and offer a confirmation that WROTE the global
        // selection — which an admin surface must never do.
        modelStoreProjectsFrgmt={modelStoreProjects.items}
        onOk={(_e, tasks, vfolderId) => {
          setSelectedImportRevisions([]);
          updateFetchKey();
          notifyImportingRevisionsToFolder(tasks, vfolderId);
        }}
        onCancel={() => {
          setSelectedImportRevisions([]);
        }}
        open={!!artifact && !_.isEmpty(selectedImportRevisions)}
      />
    </div>
  );
};

export default ReservoirArtifactDetailPage;
