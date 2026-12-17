/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ImageListNamespacesQuery } from '../__generated__/ImageListNamespacesQuery.graphql';
import {
  AdminImageFilter,
  ImageListQuery,
  ImageOrderBy,
  ScopedImageFilter,
} from '../__generated__/ImageListQuery.graphql';
import {
  ImageListRowsFragment$data,
  ImageListRowsFragment$key,
} from '../__generated__/ImageListRowsFragment.graphql';
import { App } from '../app-shim';
import { isPrivateImage } from '../helper';
import {
  applyLabelOverrides,
  mergeImageResourceLimits,
} from '../helper/imageResourceLimits';
import {
  useBackendAIImageMetaData,
  useSuspendedBackendaiClient,
} from '../hooks';
import { useBAIOffsetPageStateOnSearchParam } from '../hooks/reactPaginationQueryOptions';
import { useCurrentScope } from '../hooks/useCurrentProject';
import { useHiddenColumnKeysSetting } from '../hooks/useHiddenColumnKeysSetting';
import { useDescribeScanImageError, useScanImage } from '../hooks/useScanImage';
import { ProjectContextOrNull } from '../types/projectContext';
import AliasedImageTagTokens from './AliasedImageTagTokens';
import ImageInstallModal from './ImageInstallModal';
import ImportImageModal from './ImportImageModal';
import ManageAppsModal from './ManageAppsModal';
import ManageImageResourceLimitModal from './ManageImageResourceLimitModal';
import ProjectSelectForAdminPage from './ProjectSelectForAdminPage';
import TableColumnsSettingModal from './TableColumnsSettingModal';
import { Badge } from '@lablup/ui-common/Badge';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAISelectionLabel,
  BAIResourceNumberWithIcon,
  BAISelect,
  BAITable,
  BAIText,
  BAIBooleanToken,
  BAITokenRow,
  BAIUnmountAfterClose,
  convertToBinaryUnit,
  filterOutEmpty,
  filterOutNullAndUndefined,
  parseImageTag,
  type BAIColumnType,
  useBAITableSettingModal,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  LayoutGrid,
  RotateCw,
  Settings,
  ArrowDownToLine,
  Import,
  ScanSearch,
  SquarePenIcon,
} from 'lucide-react';
import {
  Key,
  Suspense,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

type ImageRow = ImageListRowsFragment$data[number];

/**
 * The flat shape `ImageInstallModal` and the image name helpers read: the
 * registry host, the namespace (`image`) and the tag of the canonical name,
 * with the install state, the labels and the resource limits.
 */
export interface EnvironmentImage {
  id: string;
  registry: string;
  namespace: string;
  tag: string | null;
  architecture: string;
  installed: boolean;
  labels: ReadonlyArray<{ key: string; value: string }>;
  resource_limits: ReadonlyArray<{
    key: string;
    min: string | null;
    max: string | null;
  }>;
}

/** The slots of a row: the label minimums with the administrator's limits on top. */
const getResourceLimits = (row: ImageRow) =>
  mergeImageResourceLimits(
    applyLabelOverrides(row.labels, row.labelOverrides),
    row.resourceLimits,
  );

/** An image is installed when an agent the caller can read has it. */
const isInstalled = (row: ImageRow) => row.installedAgents.totalCount > 0;

const toEnvironmentImage = (row: ImageRow): EnvironmentImage => ({
  id: row.id,
  registry: row.registryHost,
  namespace: row.image,
  tag: row.tag ?? null,
  architecture: row.architecture,
  installed: isInstalled(row),
  labels: applyLabelOverrides(row.labels, row.labelOverrides),
  resource_limits: _.map(getResourceLimits(row), ({ slotName, min, max }) => ({
    key: slotName,
    min,
    max,
  })),
});

/** `image` holds the project as its first path segment; the base image name does not. */
const getBaseImageName = (row: ImageRow) =>
  row.project && _.startsWith(row.image, `${row.project}/`)
    ? row.image.slice(row.project.length + 1)
    : row.image;

/**
 * Columns that carry detail rather than identity: off until asked for.
 * `status` is in here because the list is live-only unless the user adds a
 * state condition, so the column would read READY on every row by default.
 */
const DEFAULT_HIDDEN_IMAGE_COLUMN_KEYS = [
  'status',
  'type',
  'is_local',
  'aliases',
  'supported_accelerators',
];

/** The `ImageOrderBy` fields the list sorts by. */
const IMAGE_ORDER_FIELDS = [
  'createdAt',
  'updatedAt',
  'name',
  'image',
  'registryHost',
  'architecture',
  'lastUsedAt',
] as const;

/** The images the project select can narrow to are the ones of its registry namespaces; the page has at most this many. */
const NAMESPACE_LIMIT = 100;

const IMAGE_STATES = ['READY', 'DELETED', 'PURGING'] as const;

interface ImageListProps {
  /**
   * Explicit project prop contract (ADR-0001, FR-3415). The Environments page
   * owns the (URL-persisted) choice; this component never reads the ambient
   * current project.
   *
   * `null` is NOT an error state: the list then scopes to the whole DOMAIN
   * (a superadmin reads every image) and the project becomes an optional
   * filter that narrows it. See ADR-0001 for why not the ambient project.
   */
  project: ProjectContextOrNull;
  /**
   * Reports the project the user picked — or `null` when the filter is
   * cleared — in the in-list selector. The project narrows what this list
   * SHOWS, so the selector is a content-scoped control and lives in this
   * list's own filter row rather than in the page's card header
   * (`.claude/rules/use-bai-card.md`).
   */
  onChangeProject: (project: ProjectContextOrNull) => void;
  style?: React.CSSProperties;
}

const ImageList: React.FC<ImageListProps> = ({
  project,
  onChangeProject,
  style,
}) => {
  'use memo';

  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();

  const projectSelect = (
    <BAIFlex gap="xs" align="center" wrap="wrap">
      <Text color="secondary">{t('general.Project')}</Text>
      <Suspense
        fallback={
          <BAISelect
            loading
            disabled
            placeholder={t('environment.AllProjects')}
            style={{ minWidth: 180 }}
          />
        }
      >
        <ProjectSelectForAdminPage
          data-testid="environment-project-select"
          domain={baiClient._config.domainName}
          // `null`, not `undefined`: ProjectSelect treats `undefined` as
          // uncontrolled and would keep showing the cleared project.
          value={project?.id ?? null}
          // An optional FILTER: clearing it calls `onSelectProject` with no
          // option, which puts the list back on the domain-wide default.
          allowClear
          placeholder={t('environment.AllProjects')}
          style={{ minWidth: 180 }}
          onSelectProject={(projectInfo) => {
            onChangeProject(
              projectInfo
                ? { id: projectInfo.projectId, name: projectInfo.projectName }
                : null,
            );
          }}
        />
      </Suspense>
    </BAIFlex>
  );

  return (
    <ImageListInScope
      projectId={project?.id ?? null}
      projectSelect={projectSelect}
      style={style}
    />
  );
};

interface ImageListInScopeProps {
  /** The project filter; `null` reads the whole domain. */
  projectId: string | null;
  /** The project filter control, rendered inside the filter row. */
  projectSelect: React.ReactNode;
  style?: React.CSSProperties;
}

const ImageListInScope: React.FC<ImageListInScopeProps> = ({
  projectId,
  projectSelect,
  style,
}) => {
  'use memo';

  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { domain } = useCurrentScope();
  const [selectedRows, setSelectedRows] = useState<ImageRow[]>([]);
  const [, { tagAlias }] = useBackendAIImageMetaData();
  const [managingApp, setManagingApp] = useState<ImageRow | null>(null);
  const [managingResourceLimit, setManagingResourceLimit] =
    useState<ImageRow | null>(null);
  const [isOpenInstallModal, setIsOpenInstallModal] = useState<boolean>(false);
  const [isOpenImportImageModal, setIsOpenImportImageModal] =
    useState<boolean>(false);
  const [, startTransition] = useTransition();
  const [installingImages, setInstallingImages] = useState<string[]>([]);
  const { message } = App.useApp();
  const columnSetting = useBAITableSettingModal();
  const [isPendingRefreshTransition, startRefreshTransition] = useTransition();
  const scanImage = useScanImage();
  // The polling stops when the list unmounts.
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    return () => controller.abort();
  }, []);
  const describeScanError = useDescribeScanImageError();

  // A superadmin with no project reads every image. Anyone else, and a
  // project filter, read the images of the registry namespaces the scope
  // reaches.
  const isAdminScope = baiClient.is_superadmin && !projectId;

  // Selected rows belong to one scope. Reset during render rather than
  // remounting on a `key`, which would discard the deferred scope transition
  // below (it renders the previous list while the new scope loads).
  const [selectedRowsProjectId, setSelectedRowsProjectId] = useState(projectId);
  if (selectedRowsProjectId !== projectId) {
    setSelectedRowsProjectId(projectId);
    setSelectedRows([]);
  }

  const { scopedContainerRegistryNamespaces } =
    useLazyLoadQuery<ImageListNamespacesQuery>(
      graphql`
        query ImageListNamespacesQuery(
          $scope: ContainerRegistryNamespaceScope!
          $limit: Int!
          $skip: Boolean!
        ) {
          scopedContainerRegistryNamespaces(scope: $scope, limit: $limit)
            @skip(if: $skip) {
            totalCount
            items {
              entityId
            }
          }
        }
      `,
      {
        scope: projectId ? { projectIds: [projectId] } : domain,
        limit: NAMESPACE_LIMIT,
        skip: isAdminScope,
      },
      { fetchPolicy: 'store-and-network' },
    );
  const namespaceIds = _.map(
    scopedContainerRegistryNamespaces?.items,
    'entityId',
  );

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    ...page
  } = useBAIOffsetPageStateOnSearchParam<AdminImageFilter, ImageOrderBy>({
    pageSize: 20,
    // Newest registration first, so an image imported a moment ago is on page 1.
    order: '-createdAt',
    orderFields: IMAGE_ORDER_FIELDS,
  });
  const deferredVariables = useDeferredValue(variables);

  const { adminImages, scopedImages } = useLazyLoadQuery<ImageListQuery>(
    graphql`
      query ImageListQuery(
        $limit: Int!
        $offset: Int!
        $adminFilter: AdminImageFilter
        $scopedFilter: ScopedImageFilter
        $orderBy: [ImageOrderBy!]
        $namespaceIds: [UUID!]!
        $useAdmin: Boolean!
        $useScoped: Boolean!
      ) {
        adminImages(
          filter: $adminFilter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @include(if: $useAdmin) {
          totalCount
          items {
            id
            ...ImageListRowsFragment
          }
        }
        scopedImages(
          scope: { containerRegistryNamespaceIds: $namespaceIds }
          filter: $scopedFilter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @include(if: $useScoped) {
          totalCount
          items {
            id
            ...ImageListRowsFragment
          }
        }
      }
    `,
    {
      limit: deferredVariables.limit,
      offset: deferredVariables.offset,
      adminFilter: deferredVariables.filter,
      scopedFilter: deferredVariables.filter as ScopedImageFilter | undefined,
      orderBy: deferredVariables.orderBy,
      namespaceIds,
      useAdmin: isAdminScope,
      useScoped: !isAdminScope && namespaceIds.length > 0,
    },
    queryOptions,
  );
  const imagePage = adminImages ?? scopedImages;

  const imageData = useFragment<ImageListRowsFragment$key>(
    graphql`
      fragment ImageListRowsFragment on Image @relay(plural: true) {
        id
        entityId
        name
        registryHost
        project
        image
        tag
        architecture
        configDigest
        sizeBytes
        isLocal
        type
        state
        accelerators
        labels {
          key
          value
        }
        labelOverrides {
          key
          value
        }
        resourceLimits {
          slotName
          min
          max
        }
        aliases(limit: 10) {
          items {
            alias
          }
        }
        installedAgents(limit: 1) {
          totalCount
        }
        ...AliasedImageTagTokensFragment
        ...ManageImageResourceLimitModal_image
        ...ManageAppsModal_image
      }
    `,
    _.compact(imagePage?.items ?? []),
  );

  const columns: Array<BAIColumnType<ImageRow>> = filterOutEmpty([
    // TODO(needs-backend): `Image` has no filter on `installedAgents`, so the
    // installed-only view cannot be a server filter; the badge is read per row.
    {
      title: t('environment.Status'),
      dataIndex: 'installed',
      key: 'installed',
      render: (_text, row) => (
        <BAIFlex direction="row" gap="xxs" wrap="wrap">
          {row?.id && installingImages.includes(row.id) ? (
            <Badge variant="info" label={t('environment.Installing')} />
          ) : isInstalled(row) ? (
            <Badge variant="success" label={t('environment.Installed')} />
          ) : null}
          {/* An installed private image cannot be picked in the session
              launcher, so surface the label here (FR-70). */}
          {isPrivateImage(row) ? (
            <Token color="red" label={t('environment.Private')} />
          ) : null}
        </BAIFlex>
      ),
    },
    {
      title: t('environment.FullImagePath'),
      key: 'fullImagePath',
      // The record arrives as `render`'s SECOND argument — this column is
      // computed and has no `dataIndex`, so the first argument (the cell
      // value) is `undefined`. Reading the row off the first argument is an
      // rc-table quirk that `BAITable` does not reproduce; taking it
      // from the second is the Astryx/antd `(value, record, index)` contract.
      render: (_value, row) => (
        // The table cell is `white-space: nowrap; overflow: hidden`, so an
        // untruncated path is clipped rather than wrapped.
        <BAIText monospace copyable ellipsis={{ tooltip: true }}>
          {`${row.name}@${row.architecture}`}
        </BAIText>
      ),
      sorter: true,
      sortKey: 'name',
      width: 480,
    },
    {
      title: t('environment.Registry'),
      dataIndex: 'registryHost',
      key: 'registry',
      sorter: true,
      sortKey: 'registryHost',
    },
    {
      title: t('environment.Architecture'),
      dataIndex: 'architecture',
      key: 'architecture',
      sorter: true,
    },
    {
      title: t('environment.Namespace'),
      key: 'namespace',
      dataIndex: 'image',
      sorter: true,
      sortKey: 'image',
    },
    {
      title: t('environment.BaseImageName'),
      key: 'base_image_name',
      render: (_text, row) => tagAlias(getBaseImageName(row)),
    },
    {
      title: t('environment.Version'),
      key: 'version',
      render: (_text, row) => parseImageTag(row.tag).version,
    },
    // TODO(needs-backend): `ImageOrderBy` has no tag field, so the tags column
    // cannot sort on the server.
    {
      title: t('environment.Tags'),
      key: 'tags',
      render: (_text, row) => <AliasedImageTagTokens imageFrgmt={row} />,
    },
    {
      title: t('environment.ImageStatus'),
      key: 'status',
      dataIndex: 'state',
      render: (value) =>
        value ? (
          <Badge
            variant={
              value === 'READY'
                ? 'success'
                : value === 'DELETED'
                  ? 'error'
                  : 'warning'
            }
            label={value}
          />
        ) : (
          '-'
        ),
    },
    {
      title: t('data.Type'),
      key: 'type',
      dataIndex: 'type',
      render: (value) => value ?? '-',
    },
    {
      title: t('environment.Local'),
      key: 'is_local',
      dataIndex: 'isLocal',
      render: (value) => <BAIBooleanToken value={value} />,
    },
    {
      title: t('environment.Size'),
      key: 'size_bytes',
      dataIndex: 'sizeBytes',
      render: (value) => {
        // `convertToBinaryUnit` throws on anything it cannot parse, which
        // would take the whole table down with it.
        const bytes = _.toNumber(value);
        if (_.isNil(value) || !_.isFinite(bytes)) {
          return '-';
        }
        const size = convertToBinaryUnit(_.toString(bytes), 'auto', 2, true);
        return size ? `${size.numberFixed} ${size.displayUnit}` : '-';
      },
    },
    {
      title: t('environment.Aliases'),
      key: 'aliases',
      render: (_text, row) => (
        <BAITokenRow
          items={_.map(row.aliases.items, ({ alias }) => ({
            key: alias,
            label: alias,
          }))}
        />
      ),
    },
    {
      title: t('environment.SupportedAccelerators'),
      key: 'supported_accelerators',
      render: (_text, row) =>
        _.isEmpty(row.accelerators)
          ? '-'
          : _.join(_.compact(row.accelerators), ', '),
    },
    {
      title: t('environment.Digest'),
      dataIndex: 'configDigest',
      key: 'digest',
      render: (_text, row) => (
        // antd `Text ellipsis={{tooltip}} maxWidth 200` -> Astryx Text
        // maxLines (truncate tooltip built in); width lives on the BAIFlex
        // wrapper because Astryx Text has no style/width prop.
        <BAIFlex style={{ maxWidth: 200 }} align="stretch">
          <Text maxLines={1}>{row.configDigest ?? ''}</Text>
        </BAIFlex>
      ),
    },
    {
      title: t('environment.ResourceLimit'),
      key: 'resource_limits',
      render: (_text, row) => (
        <BAIFlex direction="row" gap="xxs">
          {getResourceLimits(row).map((resourceLimit) => (
            <BAIResourceNumberWithIcon
              key={resourceLimit.slotName}
              type={resourceLimit.slotName}
              value={resourceLimit.min || '0'}
              max={resourceLimit.max || 'Infinity'}
            />
          ))}
        </BAIFlex>
      ),
    },
    {
      title: t('general.Control'),
      key: 'control',
      dataIndex: 'control',
      fixed: 'right',
      render: (_text, row) => (
        <BAIFlex
          direction="row"
          align="stretch"
          justify="center"
          gap="xxs"
          onClick={(e) => {
            // To prevent the click event from selecting the row
            e.stopPropagation();
          }}
        >
          {/* PILOT-DECISION: antd text Buttons with token('--color-info')-tinted
              icons -> Astryx ghost IconButtons. IconButton's variant enum is
              closed, so the info-blue icon tint is dropped (P5/P11);
              accessible labels reuse the modal titles they open (P8).
              QA-FINDINGS Q-37 — SUPERSEDED for the colour half. The report
              "/admin/environment 페이지의 control 버튼 색상이 default 입니다"
              is precisely this drop: measured rgb(20,20,20) light /
              rgb(255,255,255) dark against antd's `colorInfo` #028DF2/#0387BF.
              The closed enum still has no colour slot, but `className` does:
              `--color-text-accent` on this route resolves through
              the admin `WebUIThemeProvider` to #028DF2/#0387bf, i.e. `colorInfo` exactly,
              so the class restores the tint without a per-route read. The
              `type="text"` hover wash (`colorBgTextHover` rgba(0,0,0,0.06)) is
              already what Astryx's ghost `:hover` paints, so it is untouched.
              See `packages/backend.ai-ui/src/styles/actionAccent.css`. */}
          <IconButton
            className="bai-action-accent"
            variant="ghost"
            icon={<SquarePenIcon />}
            label={t('environment.ModifyMinimumImageResourceLimit')}
            tooltip={t('environment.ModifyMinimumImageResourceLimit')}
            onClick={() => setManagingResourceLimit(row)}
          />
          <IconButton
            className="bai-action-accent"
            variant="ghost"
            icon={<LayoutGrid size="1em" />}
            label={t('environment.ManageApps')}
            tooltip={t('environment.ManageApps')}
            data-testid="image-manage-apps-button"
            onClick={() => {
              setManagingApp(row);
            }}
          />
          {/* `scanImage` is superadmin-only; a non-READY row is not
              offered a refresh. */}
          {baiClient.is_superadmin && row.state === 'READY' ? (
            <IconButton
              className="bai-action-accent"
              variant="ghost"
              icon={<ScanSearch size="1em" />}
              label={t('environment.RescanImage')}
              tooltip={t('environment.RescanImage')}
              clickAction={async () => {
                try {
                  await scanImage({
                    imageId: row.entityId,
                    signal: abortRef.current?.signal,
                  });
                  message.success(
                    t('environment.RescanImageSuccess', { name: row.name }),
                  );
                  page.updateFetchKey();
                } catch (error) {
                  // The list unmounted: nothing to report.
                  if ((error as { isAborted?: boolean })?.isAborted) return;
                  message.error(
                    describeScanError(error, {
                      notFound: t('environment.ImageNotFoundInRegistry'),
                      forbidden: t('environment.RescanImageRequiresSuperadmin'),
                    }),
                  );
                }
              }}
            />
          ) : null}
        </BAIFlex>
      ),
    },
  ]);

  const [storedHiddenColumnKeys, setHiddenColumnKeys] =
    useHiddenColumnKeysSetting('ImageList');
  // The setting is only seeded once the user opens the column settings, so an
  // untouched account gets the defaults rather than every column at once.
  const hiddenColumnKeys =
    storedHiddenColumnKeys ?? DEFAULT_HIDDEN_IMAGE_COLUMN_KEYS;

  return (
    <>
      <BAIFlex
        direction="column"
        align="stretch"
        style={{
          flex: 1,
          ...style,
        }}
        gap="sm"
      >
        <BAIFlex justify="between" gap="xs" wrap="wrap">
          <BAIFlex gap="xs" align="center" wrap="wrap">
            {projectSelect}
            <BAIGraphQLPropertyFilter<AdminImageFilter>
              filterProperties={[
                {
                  key: 'entityId',
                  propertyLabel: t('environment.ID'),
                  type: 'uuid',
                },
                {
                  key: 'name',
                  propertyLabel: t('environment.Name'),
                  type: 'string',
                },
                {
                  key: 'registryHost',
                  propertyLabel: t('environment.Registry'),
                  type: 'string',
                },
                {
                  key: 'project',
                  propertyLabel: t('environment.RegistryProject'),
                  type: 'string',
                },
                {
                  key: 'image',
                  propertyLabel: t('environment.Namespace'),
                  type: 'string',
                },
                {
                  key: 'tag',
                  propertyLabel: t('environment.Tags'),
                  type: 'string',
                },
                {
                  key: 'architecture',
                  propertyLabel: t('environment.Architecture'),
                  type: 'string',
                  strictSelection: true,
                  defaultOperator: 'equals',
                  options: [
                    { label: 'x86_64', value: 'x86_64' },
                    { label: 'aarch64', value: 'aarch64' },
                  ],
                },
                {
                  key: 'state',
                  propertyLabel: t('environment.ImageStatus'),
                  type: 'enum',
                  options: _.map([...IMAGE_STATES], (state) => ({
                    label: state,
                    value: state,
                  })),
                },
                {
                  key: 'type',
                  propertyLabel: t('data.Type'),
                  type: 'enum',
                  options: [
                    { label: 'COMPUTE', value: 'COMPUTE' },
                    { label: 'SERVICE', value: 'SERVICE' },
                    { label: 'SYSTEM', value: 'SYSTEM' },
                  ],
                },
                {
                  key: 'isLocal',
                  propertyLabel: t('environment.Local'),
                  type: 'boolean',
                },
                {
                  key: 'createdAt',
                  propertyLabel: t('general.CreatedAt'),
                  type: 'datetime',
                },
                {
                  key: 'accelerators',
                  propertyLabel: t('environment.SupportedAccelerators'),
                  type: 'string',
                },
              ]}
              value={filter}
              onChange={(value) => {
                setFilter(value ?? null);
              }}
            />
          </BAIFlex>
          <BAIFlex gap={'xs'}>
            {selectedRows.length > 0 ? (
              <BAISelectionLabel
                count={selectedRows.length}
                onClearSelection={() => setSelectedRows([])}
              />
            ) : null}
            <IconButton
              label={t('button.Refresh')}
              tooltip={t('button.Refresh')}
              icon={<RotateCw size="1em" />}
              isLoading={isPendingRefreshTransition}
              onClick={() => {
                setSelectedRows([]);
                startRefreshTransition(() => page.updateFetchKey());
              }}
            />
            {/* `scanContainerRegistryNamespace` is superadmin-only, a
                narrower role than this admin-scoped tab. */}
            {baiClient.is_superadmin ? (
              <Button
                variant="secondary"
                icon={<Import size="1em" />}
                label={t('environment.ImportImage')}
                onClick={() => setIsOpenImportImageModal(true)}
              />
            ) : null}
            {/* PILOT-DECISION: the hand-painted primary button
                (style backgroundColor token('--color-accent')) becomes Astryx
                `Button variant="primary"` — the brand accent comes from the
                theme layer, not an inline style (P5). */}
            {/* TODO(needs-backend): the v2 schema has no mutation that pulls an
                image onto an agent. Searched `install`, `pull` and `preload`
                in the Mutation type; only `scanImage` and `purgeAgentImages`
                touch images and agents. The install modal still runs the REST
                install session, so the button stays off until v2 has one. */}
            <Tooltip content={t('environment.InstallImageNotAvailable')}>
              <span>
                <Button
                  variant="primary"
                  icon={<ArrowDownToLine size="1em" />}
                  label={t('environment.InstallImage')}
                  isDisabled
                  onClick={() => {
                    if (selectedRows.length === 0) {
                      message.error(t('environment.NoImagesAreSelected'));
                      return;
                    }
                    if (selectedRows.some((image) => !isInstalled(image))) {
                      setIsOpenInstallModal(true);
                      return;
                    }
                    message.error(t('environment.AlreadyInstalledImage'));
                  }}
                />
              </span>
            </Tooltip>
          </BAIFlex>
        </BAIFlex>
        {(scopedContainerRegistryNamespaces?.totalCount ?? 0) >
        NAMESPACE_LIMIT ? (
          <Banner
            role="status"
            status="warning"
            title={t('environment.NamespaceLimitExceeded', {
              count: NAMESPACE_LIMIT,
            })}
          />
        ) : null}
        <BAITable
          scroll={{ x: 'max-content' }}
          resizable
          rowKey="id"
          pagination={{
            total: imagePage?.totalCount ?? undefined,
            ...page.tablePaginationOption,
            onChange: (current, pageSize) => {
              page.setTablePaginationOption({ current, pageSize });
            },
            extraContent: (
              <IconButton
                variant="ghost"
                icon={<Settings size="1em" />}
                label={t('table.SettingTable')}
                {...columnSetting.triggerProps}
              />
            ),
          }}
          dataSource={filterOutNullAndUndefined(imageData)}
          columns={_.filter(
            columns,
            (column) => !_.includes(hiddenColumnKeys, _.toString(column?.key)),
          )}
          loading={
            queryOptions.fetchKey !== page.fetchKey ||
            deferredVariables !== variables
          }
          order={order}
          onChangeOrder={(nextOrder) => {
            setOrder(nextOrder);
          }}
          rowSelection={{
            type: 'checkbox',
            onChange: (_, selectedRows) => {
              setSelectedRows(selectedRows);
            },
            selectedRowKeys: selectedRows.map((row) => row.id) as Key[],
          }}
          onRow={(record) => ({
            onClick: () => {
              // selected or deselect row
              if (selectedRows.find((row) => row.id === record.id)) {
                setSelectedRows((rows) =>
                  rows.filter((row) => row.id !== record.id),
                );
              } else {
                setSelectedRows((rows) => [...rows, record]);
              }
            },
          })}
        />
      </BAIFlex>
      <ManageImageResourceLimitModal
        open={!!managingResourceLimit}
        onRequestClose={(success) => {
          setManagingResourceLimit(null);
          if (success)
            startTransition(() => {
              page.updateFetchKey();
            });
        }}
        imageFrgmt={managingResourceLimit}
      />
      <ManageAppsModal
        open={!!managingApp}
        onRequestClose={(success) => {
          setManagingApp(null);
          if (success)
            startTransition(() => {
              page.updateFetchKey();
            });
        }}
        imageFrgmt={managingApp}
      />
      <BAIUnmountAfterClose>
        <ImportImageModal
          open={isOpenImportImageModal}
          onRequestClose={() => setIsOpenImportImageModal(false)}
          onAdded={() => {
            startTransition(() => {
              page.setTablePaginationOption({ current: 1 });
              page.updateFetchKey();
            });
          }}
        />
      </BAIUnmountAfterClose>
      {/* No project is handed down: installing an image enqueues a session,
          and the modal asks for that session's own project and resource group.
          The list's project filter only decides which images are on screen.
          Wrapped in `BAIUnmountAfterClose` so the modal keeps its exit
          animation instead of vanishing instantly, while still fully
          unmounting between opens - which is what resets the project /
          resource-group selectors on every fresh open. */}
      <BAIUnmountAfterClose>
        <ImageInstallModal
          open={isOpenInstallModal}
          onRequestClose={() => {
            setIsOpenInstallModal(false);
          }}
          setInstallingImages={setInstallingImages}
          selectedRows={_.map(selectedRows, toEnvironmentImage)}
        />
      </BAIUnmountAfterClose>
      <TableColumnsSettingModal
        open={columnSetting.open}
        onRequestClose={(values) => {
          values?.selectedColumnKeys &&
            setHiddenColumnKeys(
              _.difference(
                columns.map((column) => _.toString(column.key)),
                values?.selectedColumnKeys,
              ),
            );
          columnSetting.close();
        }}
        columns={columns}
        hiddenColumnKeys={hiddenColumnKeys}
      />
    </>
  );
};

export default ImageList;
