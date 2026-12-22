/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ReservoirPageQuery,
  ReservoirPageQuery$data,
  ArtifactOrderBy,
  ArtifactType,
  AdminArtifactFilter,
} from '../../__generated__/ReservoirPageQuery.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import ScanArtifactModelsFromHuggingFaceModal from './components/ScanArtifactModelsFromHuggingFaceModal';
import { useArtifactTaskNotifications } from './hooks/useArtifactTaskNotifications';
import { Button } from '@lablup/ui-common/Button';
import { Card } from '@lablup/ui-common/Card';
import { Grid } from '@lablup/ui-common/Grid';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack } from '@lablup/ui-common/Stack';
import { Stat } from '@lablup/ui-common/lab';
import { useTheme } from '@lablup/ui-common/theme';
import {
  // TODO(needs-backend): BAIHuggingFaceRegistrySettingModal - uncomment when storage-proxy applies DB config via Redis
  BAIImportArtifactModal,
  BAIActivateArtifactsModal,
  BAIActivateArtifactsModalArtifactsFragmentKey,
  BAIArtifactTable,
  BAICard,
  type ArtifactSorterKey,
  BAIDeactivateArtifactsModal,
  BAIDeactivateArtifactsModalArtifactsFragmentKey,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIHuggingFaceIcon,
  BAIImportArtifactModalArtifactFragmentKey,
  BAIImportArtifactModalArtifactRevisionFragmentKey,
  BAISelectionLabel,
  combineFilters,
  isArtifactRevisionInTransition,
  useStatusPolling,
  useToggle,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { BanIcon, Brain, UndoIcon } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const getStateFilter = (mode: string): AdminArtifactFilter => ({
  state: { equals: mode === 'DELETED' ? 'DELETED' : 'READY' },
});

const ARTIFACT_ORDER_FIELDS = [
  'name',
  'type',
  'scannedAt',
  'updatedAt',
] as const satisfies ReadonlyArray<ArtifactSorterKey>;

type ArtifactNode = NonNullable<
  ReservoirPageQuery$data['adminArtifacts']
>['items'][number];

const ReservoirPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { notifyPullingRevisions, notifyModelScan } =
    useArtifactTaskNotifications();

  const [selectedArtifactIdList, setSelectedArtifactIdList] = useState<
    {
      id: string;
      data: ArtifactNode;
    }[]
  >([]);
  const [selectedArtifacts, setSelectedArtifacts] =
    useState<BAIDeactivateArtifactsModalArtifactsFragmentKey>([]);
  const [selectedRestoreArtifacts, setSelectedRestoreArtifacts] =
    useState<BAIActivateArtifactsModalArtifactsFragmentKey>([]);
  const [selectedArtifact, setSelectedArtifact] =
    useState<BAIImportArtifactModalArtifactFragmentKey | null>(null);
  const [selectedRevision, setSelectedRevision] =
    useState<BAIImportArtifactModalArtifactRevisionFragmentKey>([]);
  const [openHuggingFaceModal, { toggle: toggleOpenHuggingFaceModal }] =
    useToggle();
  const deferredOpenHuggingFaceModal = useDeferredValue(openHuggingFaceModal);
  // TODO(needs-backend): Uncomment when storage-proxy applies DB config via Redis
  // const [
  //   openHuggingFaceSettingModal,
  //   { toggle: toggleHuggingFaceSettingModal },
  // ] = useToggle();
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ReservoirPage',
  );

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<AdminArtifactFilter, ArtifactOrderBy>({
    pageSize: 10,
    order: '-updatedAt',
    orderFields: ARTIFACT_ORDER_FIELDS,
  });
  const [mode, setMode] = useQueryState(
    'mode',
    parseAsString.withDefault('ALIVE').withOptions({ history: 'replace' }),
  );

  const queryVariables = {
    ...variables,
    filter: combineFilters<AdminArtifactFilter>([
      variables.filter,
      getStateFilter(mode),
    ]),
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { huggingfaceRegistries, total, adminArtifacts } =
    useLazyLoadQuery<ReservoirPageQuery>(
      graphql`
        query ReservoirPageQuery(
          $filter: AdminArtifactFilter
          $orderBy: [ArtifactOrderBy!] = [{ createdAt: DESC }]
          $limit: Int!
          $offset: Int!
        ) {
          huggingfaceRegistries: adminArtifactRegistries(
            filter: { type: { equals: "huggingface" } }
            orderBy: [{ name: ASC }]
            limit: 100
          ) {
            items {
              id
              ...ScanArtifactModelsFromHuggingFaceModalRegistriesFragment
            }
          }
          total: adminArtifacts(
            orderBy: [{ createdAt: DESC }]
            filter: { state: { in: [READY, DELETED] } }
          ) {
            totalCount
          }
          adminArtifacts(
            filter: $filter
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          ) {
            totalCount
            items {
              id
              ...BAIArtifactTableArtifactFragment
              ...BAIImportArtifactModalArtifactFragment
              ...BAIDeactivateArtifactsModalArtifactsFragment
              ...BAIActivateArtifactsModalArtifactsFragment
              revisions(
                limit: 1
                orderBy: [{ version: DESC }, { updatedAt: DESC }]
              ) {
                items {
                  id
                  state
                  desiredState
                  ...BAIImportArtifactModalArtifactRevisionFragment
                }
              }
            }
          }
        }
      `,
      deferredQueryVariables,
      queryOptions,
    );

  // The latest revision of every row is read by `nodes(ids)` while it works,
  // and the whole list is read again every 30 s.
  useStatusPolling({
    nodesQuery: graphql`
      query ReservoirPageRevisionStatesQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ...BAIArtifactStatusBadgeFragment @alias(as: "statusBadge")
        }
      }
    `,
    transitionIds: adminArtifacts.items.flatMap((artifact) =>
      artifact.revisions.items
        .filter(isArtifactRevisionInTransition)
        .map((revision) => revision.id),
    ),
    onStableTick: updateFetchKey,
  });

  const isAvailableUsingHuggingFace = huggingfaceRegistries.items.length > 0;

  // TODO: implement when reservoir supports other types
  // const typeFilterGenerator = (type: 'IMAGE' | 'PACKAGE' | 'MODEL') => {
  //   return { type: { eq: type } };
  // };
  // const handleStatisticCardClick = (type: 'IMAGE' | 'PACKAGE' | 'MODEL') => {
  //   setQuery({ filter: typeFilterGenerator(type) });
  // };

  return (
    <BAIFlex direction="column" align="stretch" gap={'md'}>
      {/* antd `Row gutter={[16,16]}` + a single `Col xs={12} sm={8} lg={6}
          xl={4}` -> Astryx `Grid` on the ADR 0020 R1 recipe: the
          widest antd step is `xl={4}` (6-up from 1200px), so minWidth 200 /
          max 6, gutter 16 -> gap 4. W2A-17: grid children take `width: 100%`
          and `minWidth: 0` so a filled track cannot push past its column. */}
      <Grid columns={{ minWidth: 200, max: 6 }} gap={4} width="100%">
        {/* antd `Statistic` -> lab `Stat` (MAPPING §2 LAB; the canary is
            already in the graph for Drawer/Stepper/Tour).
            PILOT-DECISION: `Stat` has no `prefix` slot and no per-value color,
            so the `Brain` glyph moves INTO the ReactNode `value` beside the
            number, and the primary tint on both the number and the card border
            is DROPPED (P19 theme-defaults-first — `Stat` already gives the
            value display emphasis, and a hand-painted `1px solid colorPrimary`
            was antd-era chrome).
            `hoverable` + `cursor: 'pointer'` also go: the click handler that
            justified them (`handleStatisticCardClick`) is commented out, so
            the affordance was promising an interaction the card does not
            have. */}
        <Card style={{ minWidth: 0 }}>
          <Stat
            label="MODEL"
            value={
              <HStack gap={1} align="center">
                <Brain size={16} />
                {total.totalCount}
              </HStack>
            }
          />
        </Card>
      </Grid>
      <BAICard
        activeTabKey={'artifacts'}
        tabList={[
          {
            key: 'artifacts',
            tab: t('reservoirPage.ReservoirArtifacts'),
          },
        ]}
        styles={{
          body: {
            padding: `${token('--spacing-3')} ${token('--spacing-6')} ${token('--spacing-6')} ${token('--spacing-6')}`,
          },
        }}
      >
        <BAIFlex direction="column" align="stretch" gap={'sm'}>
          <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
            <BAIFlex
              gap={'sm'}
              align="start"
              style={{
                flexShrink: 1,
              }}
              wrap="wrap"
            >
              <BAISegmentedControl
                value={mode}
                onChange={(value) => {
                  setMode(value);
                  setTablePaginationOption({ current: 1 });
                  setSelectedArtifactIdList([]);
                  setSelectedArtifacts([]);
                  setSelectedRestoreArtifacts([]);
                }}
              >
                <BAISegmentedControlItem
                  value="ALIVE"
                  label={t('reservoirPage.Active')}
                />
                <BAISegmentedControlItem
                  value="DELETED"
                  label={t('reservoirPage.Inactive')}
                />
              </BAISegmentedControl>
              <BAIGraphQLPropertyFilter<AdminArtifactFilter>
                combinationMode="AND"
                onChange={(value) => {
                  setFilter(value);
                }}
                value={filter}
                filterProperties={[
                  {
                    fixedOperator: 'contains',
                    key: 'name',
                    propertyLabel: t('reservoirPage.Name'),
                    type: 'string',
                  },
                  {
                    fixedOperator: 'contains',
                    key: 'sourceRegistryType',
                    propertyLabel: t('reservoirPage.Source'),
                    type: 'string',
                  },
                  // TODO(needs-backend): the artifact filter rejects the registry relation (registry.some.name); only registryId is served.
                  {
                    fixedOperator: 'equals',
                    key: 'type',
                    propertyLabel: t('reservoirPage.Type'),
                    type: 'enum',
                    valueMode: 'scalar',
                    operators: ['equals', 'in'],
                    strictSelection: true,
                    options: _.map(
                      [
                        'MODEL',
                        // TODO: Temporarily disabled until reservoir supports other types.
                        // 'PACKAGE', 'IMAGE'
                      ] satisfies ArtifactType[],
                      (v) => ({
                        label: v,
                        value: v,
                      }),
                    ),
                  },
                ]}
              />
            </BAIFlex>
            <BAIFlex gap={'xs'} align="center">
              {selectedArtifactIdList.length > 0 && (
                <BAIFlex gap="xs">
                  <BAISelectionLabel
                    count={selectedArtifactIdList.length}
                    onClearSelection={() => setSelectedArtifactIdList([])}
                  />
                  {/* antd `Tooltip` wrapping an icon-only `Button` ->
                      `IconButton`, which requires `label` and renders the
                      tooltip itself, so the wrapper disappears and the button
                      finally has an accessible name. */}
                  <IconButton
                    variant="secondary"
                    label={
                      mode === 'ALIVE'
                        ? t('reservoirPage.Deactivate')
                        : t('reservoirPage.Activate')
                    }
                    tooltip={
                      mode === 'ALIVE'
                        ? t('reservoirPage.Deactivate')
                        : t('reservoirPage.Activate')
                    }
                    icon={
                      mode === 'ALIVE' ? (
                        <BanIcon style={{ color: token('--color-error') }} />
                      ) : (
                        <UndoIcon style={{ color: token('--color-info') }} />
                      )
                    }
                    onClick={() => {
                      if (mode === 'ALIVE') {
                        setSelectedArtifacts(
                          selectedArtifactIdList.flatMap((arr) => arr.data),
                        );
                      } else {
                        setSelectedRestoreArtifacts(
                          selectedArtifactIdList.flatMap((arr) => arr.data),
                        );
                      }
                    }}
                  />
                </BAIFlex>
              )}
              <AutoUpdateFetchKeyButton
                settingId="reservoir"
                value={fetchKey}
                loading={queryOptions.fetchKey !== fetchKey}
                onChange={() => {
                  updateFetchKey();
                  // rescanArtifacts({
                  //   variables: {
                  //     input: {
                  //       registryId: 'fe878f09-06cc-4b91-9242-4c71015cce05',
                  //       limit: 100,
                  //     },
                  //   },
                  // });
                }}
              />
              {isAvailableUsingHuggingFace && (
                <>
                  {/* TODO(needs-backend): HuggingFace registry token setting button is hidden
                     until storage-proxy applies DB config via Redis stateful state sharing. */}
                  {/* <IconButton
                        variant="secondary"
                        label={t('button.Settings')}
                        tooltip={t('button.Settings')}
                        icon={<Settings size={16} />}
                        onClick={() => toggleHuggingFaceSettingModal()}
                      /> */}
                  <Button
                    variant="primary"
                    icon={
                      <BAIHuggingFaceIcon
                        style={{
                          fontSize: '1.5em',
                        }}
                      />
                    }
                    label={t('reservoirPage.FromHuggingFace')}
                    onClick={() => toggleOpenHuggingFaceModal()}
                  />
                </>
              )}
            </BAIFlex>
          </BAIFlex>
          <BAIArtifactTable
            order={order}
            onChangeOrder={(nextOrder) => setOrder(nextOrder)}
            artifactFragment={adminArtifacts.items}
            onClickPull={(artifactId: string, revisionId: string) => {
              const artifact = adminArtifacts.items.find(
                (item) => item.id === artifactId,
              );
              if (!artifact) return;
              const revision = artifact.revisions.items.find(
                (item) => item.id === revisionId,
              );
              if (!revision) return;
              setSelectedArtifact(artifact);
              setSelectedRevision([revision]);
            }}
            onClickDelete={(artifactId: string) => {
              const artifact = adminArtifacts.items.find(
                (item) => item.id === artifactId,
              );
              if (artifact) setSelectedArtifacts([artifact]);
            }}
            onClickRestore={(artifactId: string) => {
              const artifact = adminArtifacts.items.find(
                (item) => item.id === artifactId,
              );
              if (artifact) setSelectedRestoreArtifacts([artifact]);
            }}
            rowSelection={{
              type: 'checkbox',
              onChange: (keys) => {
                const artifactIdList = adminArtifacts.items.map((e) => e.id);
                setSelectedArtifactIdList((prev) => {
                  const _filtered = prev.filter(
                    (v) => !artifactIdList.includes(v.id),
                  );
                  const _selected = adminArtifacts.items
                    .filter((e) => keys.includes(e.id))
                    .map((arr) => ({
                      id: arr.id,
                      data: arr,
                    }));
                  return _filtered.concat(_selected);
                });
              },
              selectedRowKeys: selectedArtifactIdList.map((v) => v.id),
            }}
            loading={deferredQueryVariables !== queryVariables}
            pagination={{
              pageSize: tablePaginationOption.pageSize,
              current: tablePaginationOption.current,
              total: adminArtifacts.totalCount,
              onChange: (current, pageSize) => {
                if (_.isNumber(current) && _.isNumber(pageSize)) {
                  setTablePaginationOption({ current, pageSize });
                }
              },
            }}
            tableSettings={{
              columnOverrides: columnOverrides,
              onColumnOverridesChange: setColumnOverrides,
            }}
          />
        </BAIFlex>
      </BAICard>
      <BAIImportArtifactModal
        selectedArtifactFrgmt={selectedArtifact}
        selectedArtifactRevisionFrgmt={selectedRevision}
        open={!!selectedArtifact && !_.isEmpty(selectedRevision)}
        onOk={(_e, tasks) => {
          setSelectedArtifact(null);
          setSelectedRevision([]);
          notifyPullingRevisions(tasks);
        }}
        onCancel={() => {
          setSelectedArtifact(null);
          setSelectedRevision([]);
        }}
      />
      <ScanArtifactModelsFromHuggingFaceModal
        open={deferredOpenHuggingFaceModal}
        registriesFrgmt={huggingfaceRegistries.items}
        onRequestClose={(_e, scan) => {
          toggleOpenHuggingFaceModal();
          notifyModelScan(scan, updateFetchKey);
        }}
        onCancel={toggleOpenHuggingFaceModal}
      />
      <BAIDeactivateArtifactsModal
        open={!!selectedArtifacts.length}
        selectedArtifactsFragment={selectedArtifacts}
        onCancel={() => setSelectedArtifacts([])}
        onOk={(_e, failedArtifactIds) => {
          if (failedArtifactIds.length < selectedArtifacts.length) {
            updateFetchKey();
          }
          setSelectedArtifacts([]);
          // Keep only the failed artifacts selected so the next deactivate retries them.
          setSelectedArtifactIdList((prev) =>
            prev.filter((v) => failedArtifactIds.includes(v.id)),
          );
        }}
      />
      <BAIActivateArtifactsModal
        open={!!selectedRestoreArtifacts.length}
        selectedArtifactsFragment={selectedRestoreArtifacts}
        onCancel={() => setSelectedRestoreArtifacts([])}
        onOk={(_e, failedArtifactIds) => {
          if (failedArtifactIds.length < selectedRestoreArtifacts.length) {
            updateFetchKey();
          }
          setSelectedRestoreArtifacts([]);
          // Keep only the failed artifacts selected so the next activate retries them.
          setSelectedArtifactIdList((prev) =>
            prev.filter((v) => failedArtifactIds.includes(v.id)),
          );
        }}
      />
      {/* TODO(needs-backend): HuggingFace registry setting modal is hidden
         until storage-proxy applies DB config via Redis stateful state sharing.
         When it is shown again, spread `...BAIHuggingFaceRegistrySettingModalFragment`
         on the registry items of `huggingfaceRegistries` in the page query. */}
      {/* <BAIHuggingFaceRegistrySettingModal
        open={openHuggingFaceSettingModal}
        huggingFaceRegistryFrgmt={
          huggingfaceRegistries.items[0] ?? null
        }
        onOk={() => toggleHuggingFaceSettingModal()}
        onCancel={() => toggleHuggingFaceSettingModal()}
      /> */}
    </BAIFlex>
  );
};

export default ReservoirPage;
