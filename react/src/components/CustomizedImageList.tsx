/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CustomizedImageListDeleteMutation } from '../__generated__/CustomizedImageListDeleteMutation.graphql';
import { CustomizedImageListNamespacesQuery } from '../__generated__/CustomizedImageListNamespacesQuery.graphql';
import { CustomizedImageListProjectsQuery } from '../__generated__/CustomizedImageListProjectsQuery.graphql';
import { CustomizedImageListQuery } from '../__generated__/CustomizedImageListQuery.graphql';
import {
  CustomizedImageListRowFragment$data,
  CustomizedImageListRowFragment$key,
} from '../__generated__/CustomizedImageListRowFragment.graphql';
import { App } from '../app-shim';
import TableColumnsSettingModal from '../components/TableColumnsSettingModal';
import { localeCompare } from '../helper';
import { useBackendAIImageMetaData } from '../hooks';
import { useCurrentScope } from '../hooks/useCurrentProject';
import { useHiddenColumnKeysSetting } from '../hooks/useHiddenColumnKeysSetting';
import AliasedImageTagTokens from './AliasedImageTagTokens';
import { Banner } from '@lablup/ui-common/Banner';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIDeleteConfirmModal,
  BAIFlex,
  BAITable,
  BAIText,
  filterOutEmpty,
  filterOutNullAndUndefined,
  type BAIColumnType,
  type BAIColumnsType,
  useUpdatableState,
  BAITextHighlighter,
  BAITextInput,
  parseImageTag,
  useErrorMessageResolver,
  useBAITableSettingModal,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Trash2, RotateCw, Search, Settings } from 'lucide-react';
import React, { useMemo, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

/** A customized image of the user, read from the public images or from the user's projects. */
type CustomizedImageRow = CustomizedImageListRowFragment$data[number];

/** The flat shape the image name helpers in `helper/index.tsx` read. */
export interface CommittedImage {
  id: string;
  registry: string;
  namespace: string;
  tag: string | null;
  architecture: string;
  labels: ReadonlyArray<{ key: string; value: string }>;
}

/** The projects, and so the registry namespaces, the user reads are at most this many. */
const SCOPE_LIMIT = 100;
/** The customized images of one list are at most this many; the list is not paged. */
const IMAGE_LIMIT = 100;

const getFullName = (image: CustomizedImageRow | null | undefined) =>
  image ? `${image.name}@${image.architecture}` : '';

/** `image` holds the project as its first path segment; the base image name does not. */
const getBaseImageName = (image: CustomizedImageRow) =>
  image.project && _.startsWith(image.image, `${image.project}/`)
    ? image.image.slice(image.project.length + 1)
    : image.image;

const CustomizedImageList: React.FC = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { userId } = useCurrentScope();

  const columnSetting = useBAITableSettingModal();
  const [isRefetchPending, startRefetchTransition] = useTransition();
  const [customizedImageListFetchKey, updateCustomizedImageListFetchKey] =
    useUpdatableState('initial-fetch');
  const [imageSearch, setImageSearch] = useState('');
  // Urgent mirror of the (transition-deferred) search keyword — a controlled
  // Astryx TextInput cannot be fed transition state without losing keystrokes.
  const [imageSearchInput, setImageSearchInput] = useState('');
  const [isPendingSearchTransition, startSearchTransition] = useTransition();
  const [imageToDelete, setImageToDelete] = useState<CustomizedImageRow | null>(
    null,
  );
  const [, { tagAlias }] = useBackendAIImageMetaData();

  const fetchOptions = {
    fetchPolicy:
      customizedImageListFetchKey === 'initial-fetch'
        ? ('store-and-network' as const)
        : ('network-only' as const),
    fetchKey: customizedImageListFetchKey,
  };

  // The user's customized images are the ones in the registry namespaces of
  // the user's projects and in the public ones. A namespace that no project of
  // the user reaches is not read.
  const { myProjects } = useLazyLoadQuery<CustomizedImageListProjectsQuery>(
    graphql`
      query CustomizedImageListProjectsQuery($limit: Int!) {
        myProjects(limit: $limit) {
          totalCount
          items {
            entityId
          }
        }
      }
    `,
    { limit: SCOPE_LIMIT },
    { fetchPolicy: 'store-and-network' },
  );
  const projectIds = _.map(myProjects.items, 'entityId');

  const { scopedContainerRegistryNamespaces } =
    useLazyLoadQuery<CustomizedImageListNamespacesQuery>(
      graphql`
        query CustomizedImageListNamespacesQuery(
          $projectIds: [UUID!]!
          $limit: Int!
          $skip: Boolean!
        ) {
          scopedContainerRegistryNamespaces(
            orderBy: [{ namespace: ASC }]
            scope: { projectIds: $projectIds }
            limit: $limit
          ) @skip(if: $skip) {
            totalCount
            items {
              entityId
            }
          }
        }
      `,
      {
        projectIds,
        limit: SCOPE_LIMIT,
        skip: _.isEmpty(projectIds),
      },
      { fetchPolicy: 'store-and-network' },
    );
  const namespaceIds = _.map(
    scopedContainerRegistryNamespaces?.items,
    'entityId',
  );

  const { publicImages, scopedImages } =
    useLazyLoadQuery<CustomizedImageListQuery>(
      graphql`
        query CustomizedImageListQuery(
          $namespaceIds: [UUID!]!
          $userId: UUID!
          $limit: Int!
          $skipScoped: Boolean!
        ) {
          scopedImages(
            scope: { containerRegistryNamespaceIds: $namespaceIds }
            filter: { customized: true, creatorId: { equals: $userId } }
            orderBy: [{ createdAt: DESC }]
            limit: $limit
          ) @skip(if: $skipScoped) {
            items {
              id
              ...CustomizedImageListRowFragment
            }
          }
          publicImages(
            filter: { customized: true, creatorId: { equals: $userId } }
            orderBy: [{ createdAt: DESC }]
            limit: $limit
          ) {
            items {
              id
              ...CustomizedImageListRowFragment
            }
          }
        }
      `,
      {
        namespaceIds,
        userId,
        limit: IMAGE_LIMIT,
        skipScoped: _.isEmpty(namespaceIds),
      },
      fetchOptions,
    );

  const customizedImages = useFragment(
    graphql`
      fragment CustomizedImageListRowFragment on Image @relay(plural: true) {
        id
        entityId
        name
        registryHost
        project
        image
        tag
        architecture
        configDigest
        labels {
          key
          value
        }
        ...AliasedImageTagTokensFragment
      }
    `,
    _.uniqBy(
      [...(scopedImages?.items ?? []), ...(publicImages?.items ?? [])],
      (item) => item.id,
    ) as unknown as CustomizedImageListRowFragment$key,
  );

  const [commitDelete, isInFlightDelete] =
    useMutation<CustomizedImageListDeleteMutation>(graphql`
      mutation CustomizedImageListDeleteMutation($id: UUID!) {
        deleteImage(id: $id) {
          id
          state
        }
      }
    `);

  // Sort images by name to prevent the image list from jumping around when the images are updated
  const defaultSortedImages = useMemo(
    () => _.sortBy(customizedImages, (image) => image.name),
    [customizedImages],
  );

  const filteredImageData = useMemo(() => {
    if (_.isEmpty(imageSearch)) return defaultSortedImages;
    const regExp = new RegExp(`${_.escapeRegExp(imageSearch)}`, 'i');
    return _.filter(defaultSortedImages, (image) => {
      const { version, tags } = parseImageTag(image.tag);
      return (
        regExp.test(image.registryHost) ||
        regExp.test(image.architecture) ||
        regExp.test(image.image) ||
        regExp.test(getFullName(image)) ||
        regExp.test(image.configDigest) ||
        regExp.test(version) ||
        _.some(
          tags,
          (tag) => regExp.test(tag.key) || regExp.test(tag.value ?? ''),
        )
      );
    });
  }, [imageSearch, defaultSortedImages]);

  const columns: BAIColumnsType<CustomizedImageRow> = filterOutEmpty([
    {
      title: t('environment.FullImagePath'),
      key: 'fullImagePath',
      // Computed column (no `dataIndex`), so the record comes from `render`'s
      // SECOND argument — see `ImageList`'s matching column.
      render: (_value, row) => (
        <BAIText
          monospace
          ellipsis={{ tooltip: true }}
          copyable={{ text: getFullName(row) }}
        >
          <BAITextHighlighter keyword={imageSearch}>
            {getFullName(row)}
          </BAITextHighlighter>
        </BAIText>
      ),
      sorter: (a, b) => localeCompare(getFullName(a), getFullName(b)),
      width: 480,
    },
    {
      title: t('general.Control'),
      key: 'control',
      render: (_text, row) => (
        <BAIFlex direction="row" align="stretch" justify="center" gap="xxs">
          {/* antd `type="text" danger` -> ghost IconButton + the shared
              `.bai-name-action-cell-danger` tint: Astryx IconButton has no
              `color` prop (P5) and `destructive` is a solid fill, too loud for
              a row action. */}
          <IconButton
            variant="ghost"
            className="bai-name-action-cell-danger"
            icon={<Trash2 size="1em" />}
            label={t('button.Delete')}
            tooltip={t('button.Delete')}
            onClick={() => {
              setImageToDelete(row || null);
            }}
          />
        </BAIFlex>
      ),
    },
    {
      title: t('environment.Registry'),
      dataIndex: 'registryHost',
      key: 'registry',
      sorter: (a, b) => localeCompare(a.registryHost, b.registryHost),
      render: (text) => (
        <BAITextHighlighter keyword={imageSearch}>{text}</BAITextHighlighter>
      ),
    },
    {
      title: t('environment.Architecture'),
      dataIndex: 'architecture',
      key: 'architecture',
      sorter: (a, b) => localeCompare(a.architecture, b.architecture),
      render: (text) => (
        <BAITextHighlighter keyword={imageSearch}>{text}</BAITextHighlighter>
      ),
    },
    {
      title: t('environment.Namespace'),
      key: 'namespace',
      dataIndex: 'image',
      sorter: (a, b) => localeCompare(a.image, b.image),
      render: (text) => (
        <BAITextHighlighter keyword={imageSearch}>{text}</BAITextHighlighter>
      ),
    },
    {
      title: t('environment.BaseImageName'),
      key: 'base_image_name',
      sorter: (a, b) => localeCompare(getBaseImageName(a), getBaseImageName(b)),
      render: (_text, row) => (
        <BAITextHighlighter keyword={imageSearch}>
          {tagAlias(getBaseImageName(row))}
        </BAITextHighlighter>
      ),
    },
    {
      title: t('environment.Version'),
      key: 'version',
      sorter: (a, b) =>
        localeCompare(
          parseImageTag(a.tag).version,
          parseImageTag(b.tag).version,
        ),
      render: (_text, row) => (
        <BAITextHighlighter keyword={imageSearch}>
          {parseImageTag(row.tag).version}
        </BAITextHighlighter>
      ),
    },
    {
      title: t('environment.Tags'),
      key: 'tags',
      render: (_text, row) => (
        <AliasedImageTagTokens
          imageFrgmt={row}
          highlightKeyword={imageSearch}
        />
      ),
    },

    {
      title: t('environment.Digest'),
      dataIndex: 'configDigest',
      key: 'digest',
      sorter: (a, b) => localeCompare(a.configDigest, b.configDigest),
      render: (text) => (
        // antd `Text ellipsis={{tooltip}} maxWidth 200` -> Astryx Text
        // maxLines; width lives on the BAIFlex wrapper (Text has no style).
        <BAIFlex style={{ maxWidth: 200 }} align="stretch">
          <Text maxLines={1}>
            <BAITextHighlighter keyword={imageSearch}>
              {text}
            </BAITextHighlighter>
          </Text>
        </BAIFlex>
      ),
    },
  ]);

  const [hiddenColumnKeys, setHiddenColumnKeys] = useHiddenColumnKeysSetting(
    'CustomizedImageList',
  );

  return (
    <BAIFlex direction="column" align="stretch">
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" gap="xs" wrap="wrap">
          {/* antd Input prefix/allowClear -> Astryx TextInput startIcon/
              hasClear; label is required and visually hidden (P2/P8). The
              filter input is uncontrolled in the original, so the local
              search state stays the source of truth here too. */}
          <BAITextInput
            aria-label={t('environment.SearchImages')}
            value={imageSearchInput}
            hasClear
            startIcon={Search}
            placeholder={t('environment.SearchImages')}
            onChange={(value) => {
              setImageSearchInput(value);
              startSearchTransition(() => setImageSearch(value));
            }}
            width={200}
          />
          <IconButton
            label={t('button.Refresh')}
            tooltip={t('button.Refresh')}
            icon={<RotateCw size="1em" />}
            isLoading={isRefetchPending}
            onClick={() => {
              startRefetchTransition(() => updateCustomizedImageListFetchKey());
            }}
          />
        </BAIFlex>
        {(scopedContainerRegistryNamespaces?.totalCount ?? 0) > SCOPE_LIMIT ||
        (myProjects.totalCount ?? 0) > SCOPE_LIMIT ? (
          <Banner
            role="status"
            status="warning"
            title={t('environment.NamespaceLimitExceeded', {
              count: SCOPE_LIMIT,
            })}
          />
        ) : null}
        <BAITable
          scroll={{ x: 'max-content' }}
          resizable
          loading={isPendingSearchTransition}
          columns={
            _.filter(
              columns,
              (column) =>
                !_.includes(hiddenColumnKeys, _.toString(column?.key)),
            ) as BAIColumnType<any>[]
          }
          dataSource={filterOutNullAndUndefined(filteredImageData)}
          rowKey="id"
          pagination={{
            extraContent: (
              <IconButton
                variant="ghost"
                icon={<Settings size="1em" />}
                label={t('table.SettingTable')}
                {...columnSetting.triggerProps}
              />
            ),
          }}
        />
      </BAIFlex>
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
      <BAIDeleteConfirmModal
        open={imageToDelete !== null}
        title={t('dialog.title.DeleteSomething', {
          name: getFullName(imageToDelete),
        })}
        target={t('general.Image')}
        items={
          imageToDelete
            ? [
                {
                  key: imageToDelete.id,
                  label: getFullName(imageToDelete),
                },
              ]
            : []
        }
        confirmText={t('environment.DeleteFromList')}
        requireConfirmInput
        inputProps={{
          placeholder: t('environment.DeleteFromList'),
        }}
        confirmLoading={isInFlightDelete}
        onOk={() => {
          if (imageToDelete) {
            // Only the image in this list is deleted (a soft delete an
            // administrator can restore); the tag stays in the registry.
            commitDelete({
              variables: { id: imageToDelete.entityId },
              onCompleted: (_res, errors) => {
                if (errors && errors?.length > 0) {
                  const errorMsgList = _.map(errors, (error) => error.message);
                  for (const errorMsg of errorMsgList) {
                    message.error(errorMsg);
                  }
                  return;
                }
                startRefetchTransition(() => {
                  updateCustomizedImageListFetchKey();
                });
                message.success(
                  t('environment.CustomizedImageSuccessfullyDeleted'),
                );
                setImageToDelete(null);
              },
              onError: (error) => {
                message.error(
                  getErrorMessage(
                    error,
                    t('environment.FailedToDeleteCustomizedImage'),
                  ),
                );
              },
            });
          }
        }}
        onCancel={() => {
          setImageToDelete(null);
        }}
      />
    </BAIFlex>
  );
};

export default CustomizedImageList;
