/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ImageEnvironmentSelectFormItemsImageFragment$key } from '../__generated__/ImageEnvironmentSelectFormItemsImageFragment.graphql';
import type { ImageEnvironmentSelectFormItemsNamespacesQuery } from '../__generated__/ImageEnvironmentSelectFormItemsNamespacesQuery.graphql';
import type { ImageEnvironmentSelectFormItemsPublicQuery } from '../__generated__/ImageEnvironmentSelectFormItemsPublicQuery.graphql';
import type { ImageEnvironmentSelectFormItemsScopedQuery } from '../__generated__/ImageEnvironmentSelectFormItemsScopedQuery.graphql';
import { Form } from '../form-engine';
import {
  compareImageVersions,
  getImageFullName,
  isPrivateImage,
  localeCompare,
  parseImageString,
  removeArchitectureFromImageFullName,
} from '../helper';
import { useBackendAIImageMetaData, useCurrentDomain } from '../hooks';
import { useSuspenseTanQuery } from '../hooks/reactQueryAlias';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import { useThemeMode } from '../hooks/useThemeMode';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import { ImageMetaDivider, ImageTagTokens } from './ImageTags';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
} from '@lablup/ui-common/DropdownMenu';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIDoubleToken,
  BAITextHighlighter,
  tokenColorForTagColor,
  BAIFlex,
  BAIImageMetaIcon,
  imageNodeTagFacts,
  BAISelect,
  // BAISelect still accepts antd's children option API via BUI's render-null
  // carriers; the rich JSX option rows below survive through `renderOption`.
  BAISelectOptionItem as SelectOption,
  BAISelectOptionGroup as SelectOptGroup,
  BAIText,
  BAITextInput,
  parseImageTag,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ArrowUpDown } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  readInlineData,
  useRelayEnvironment,
} from 'react-relay';
import type { Environment } from 'relay-runtime';

/** An image of the launcher's environment select, in the shape the launcher's rules read. */
export type Image = {
  /** The image `entityId`. */
  id: string;
  /** The canonical name, `registry/namespace:tag`. */
  name: string;
  registry: string;
  namespace: string;
  tag: string;
  architecture: string;
  /** The image name without its registry and project, `python` of `cr.backend.ai/stable/python`. */
  base_image_name: string;
  /** The part of the tag before the first `-`. */
  version: string;
  /** The tokens after the version of the tag. */
  tags: Array<{ key: string; value: string | null }>;
  labels: Array<{ key: string; value: string }>;
  resource_limits: Array<{
    key: string;
    min?: string | null;
    max?: string | null;
  }>;
  supported_accelerators: Array<string>;
};

const IMAGE_PAGE_LIMIT = 100;
const NAMESPACE_LIMIT = 100;

const toLauncherImage = (
  imageFrgmt: ImageEnvironmentSelectFormItemsImageFragment$key,
): Image => {
  const image = readInlineData(
    graphql`
      fragment ImageEnvironmentSelectFormItemsImageFragment on Image @inline {
        entityId
        name
        registryHost
        image
        tag
        architecture
        accelerators
        labels {
          key
          value
        }
        resourceLimits {
          slotName
          min
          max
        }
      }
    `,
    imageFrgmt,
  );
  const { version, tags } = parseImageTag(image.tag);
  return {
    id: image.entityId,
    name: image.name,
    registry: image.registryHost,
    namespace: image.image,
    tag: image.tag ?? '',
    architecture: image.architecture,
    base_image_name: _.last(image.image.split('/')) ?? image.image,
    version,
    tags,
    labels: _.map(image.labels, ({ key, value }) => ({ key, value })),
    resource_limits: _.map(image.resourceLimits, (limit) => ({
      key: limit.slotName,
      min: limit.min,
      max: limit.max,
    })),
    supported_accelerators: [...image.accelerators],
  };
};

/**
 * The images the user can pick for a session: the public ones and those of the
 * registry namespaces of the domain and the project, every page.
 */
// TODO(needs-backend): the image filters have no "installed on an agent" condition, so
// `showNonInstalledImages` has no effect and every image is listed.
const fetchLauncherImages = async (
  env: Environment,
  domainId: string,
  projectId: string | undefined,
): Promise<Image[]> => {
  const images: Image[] = [];
  for (let offset = 0; ; offset += IMAGE_PAGE_LIMIT) {
    const page = await fetchQuery<ImageEnvironmentSelectFormItemsPublicQuery>(
      env,
      graphql`
        query ImageEnvironmentSelectFormItemsPublicQuery(
          $offset: Int!
          $limit: Int!
        ) {
          publicImages(
            orderBy: [{ name: ASC }]
            offset: $offset
            limit: $limit
          ) {
            totalCount
            items {
              ...ImageEnvironmentSelectFormItemsImageFragment
            }
          }
        }
      `,
      { offset, limit: IMAGE_PAGE_LIMIT },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    images.push(
      ..._.map(page?.publicImages.items, (item) => toLauncherImage(item)),
    );
    if (offset + IMAGE_PAGE_LIMIT >= (page?.publicImages.totalCount ?? 0)) {
      break;
    }
  }

  const namespaces =
    await fetchQuery<ImageEnvironmentSelectFormItemsNamespacesQuery>(
      env,
      graphql`
        query ImageEnvironmentSelectFormItemsNamespacesQuery(
          $domainIds: [UUID!]
          $projectIds: [UUID!]
          $limit: Int!
        ) {
          scopedContainerRegistryNamespaces(
            scope: { domainIds: $domainIds, projectIds: $projectIds }
            filter: { isGlobal: false }
            limit: $limit
          ) {
            items {
              entityId
            }
          }
        }
      `,
      {
        domainIds: [domainId],
        projectIds: projectId ? [projectId] : null,
        limit: NAMESPACE_LIMIT,
      },
      { fetchPolicy: 'network-only' },
    ).toPromise();
  const namespaceIds = _.map(
    namespaces?.scopedContainerRegistryNamespaces.items,
    'entityId',
  );
  for (let offset = 0; !_.isEmpty(namespaceIds); offset += IMAGE_PAGE_LIMIT) {
    const page = await fetchQuery<ImageEnvironmentSelectFormItemsScopedQuery>(
      env,
      graphql`
        query ImageEnvironmentSelectFormItemsScopedQuery(
          $namespaceIds: [UUID!]!
          $offset: Int!
          $limit: Int!
        ) {
          scopedImages(
            scope: { containerRegistryNamespaceIds: $namespaceIds }
            orderBy: [{ name: ASC }]
            offset: $offset
            limit: $limit
          ) {
            totalCount
            items {
              ...ImageEnvironmentSelectFormItemsImageFragment
            }
          }
        }
      `,
      { namespaceIds, offset, limit: IMAGE_PAGE_LIMIT },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    images.push(
      ..._.map(page?.scopedImages.items, (item) => toLauncherImage(item)),
    );
    if (offset + IMAGE_PAGE_LIMIT >= (page?.scopedImages.totalCount ?? 0)) {
      break;
    }
  }
  return _.uniqBy(images, 'id');
};

type ImageGroup = {
  groupName: string;
  environmentGroups: {
    environmentName: string;
    displayName: string;
    prefix?: string;
    images: Image[];
    dedicatedAccelerators: string[];
  }[];
};

// Quick-pick options repeat an environment listed below, so they need their own value.
// `~` cannot start a registry host, so no real `registry/namespace` carries this prefix.
const DEDICATED_OPTION_VALUE_PREFIX = '~accelerator-dedicated:';

// An image's explicit `supported_accelerators`; empty for a generic image
// (`*`, or `''` from pre-BA-2358 managers).
const getDedicatedAccelerators = (image: Image | undefined): string[] => {
  if (_.includes(image?.supported_accelerators, '*')) return [];
  return _.uniq(
    _.filter(
      image?.supported_accelerators,
      (accelerator): accelerator is string => !!accelerator,
    ),
  );
};

export type ImageEnvironmentFormInput = {
  environments: {
    environment: string;
    version: string;
    image: Image | undefined;
    manual?: string;
    customizedTag?: string;
  };
};

interface ImageEnvironmentSelectFormItemsProps {
  filter?: (image: Image) => boolean;
  showPrivate?: boolean;
}

const ImageEnvironmentSelectFormItems: React.FC<
  ImageEnvironmentSelectFormItemsProps
> = ({ filter, showPrivate }) => {
  'use memo';
  const form = Form.useFormInstance<ImageEnvironmentFormInput>();
  const environments = Form.useWatch('environments', { form, preserve: true });
  const loginConfig = useEffectiveLoginConfig();

  const [versionSearch, setVersionSearch] = useState('');
  const { t } = useTranslation();
  const [metadata, { getImageMeta, tagAlias }] = useBackendAIImageMetaData();
  const { token } = useTheme();
  const { isDarkMode } = useThemeMode();
  const [showDedicatedFirstSetting, setShowDedicatedFirst] =
    useBAISettingUserState('show_accelerator_dedicated_images_first');
  // On until the user explicitly turns it off.
  const showDedicatedFirst = showDedicatedFirstSetting ?? true;

  const relayEnv = useRelayEnvironment();
  const { id: domainId } = useCurrentDomain();
  const currentProject = useCurrentProjectValue();
  const { data: images } = useSuspenseTanQuery({
    queryKey: ['launcherImages', domainId, currentProject.id],
    queryFn: () =>
      fetchLauncherImages(relayEnv, domainId, currentProject.id ?? undefined),
    staleTime: 0,
  });

  const imageGroups: ImageGroup[] = _.sortBy(
    _.map(
      _.groupBy(
        _.filter(images, (image) => {
          return (
            (showPrivate ? true : !isPrivateImage(image)) &&
            (filter ? filter(image) : true)
          );
        }),
        (image) => {
          // group by using `group` property of image info
          return (
            metadata?.imageInfo[getImageMeta(getImageFullName(image) || '').key]
              ?.group || 'Custom Environments'
          );
        },
      ),
      (images, groupName) => {
        return {
          groupName,
          groupSortKey: metadata?.groupSortKeyMap?.[groupName] || groupName,
          environmentGroups: _.sortBy(
            _.map(
              // sub group by using (environment) `name` property of image info
              _.groupBy(images, (image) => {
                return (
                  // metadata?.imageInfo[
                  //   getImageMeta(getImageFullName(image) || "").key
                  // ]?.name || image?.name
                  `${image?.registry}/${image?.namespace}`
                );
              }),
              (images, environmentName) => {
                const imageKey = environmentName.split('/')?.[2];
                const displayName =
                  (imageKey && metadata?.imageInfo[imageKey]?.name) ||
                  (_.last(environmentName.split('/')) as string);
                const sortedImages = images.sort(
                  (a, b) =>
                    compareImageVersions(
                      // latest version comes first
                      b?.tag?.split('-')?.[0] ?? '',
                      a?.tag?.split('-')?.[0] ?? '',
                    ) || localeCompare(a?.architecture, b?.architecture),
                );

                return {
                  environmentName,
                  displayName,
                  prefix: environmentName.split('/').slice(1, -1).join('/'),
                  // `_.sortBy` is stable, so the version order holds within each half.
                  images: showDedicatedFirst
                    ? _.sortBy(sortedImages, (image) =>
                        _.isEmpty(getDedicatedAccelerators(image)) ? 1 : 0,
                      )
                    : sortedImages,
                  dedicatedAccelerators: _.uniq(
                    _.flatMap(images, (image) =>
                      getDedicatedAccelerators(image),
                    ),
                  ),
                };
              },
            ),
            showDedicatedFirst
              ? [
                  (item) => (_.isEmpty(item.dedicatedAccelerators) ? 1 : 0),
                  (item) => item.displayName,
                ]
              : (item) => item.displayName,
          ),
        };
      },
    ),
    (item) => item.groupSortKey,
  );

  // If not initial value, select first value
  // auto select when relative field is changed
  useEffect(() => {
    if (!_.isEmpty(environments?.manual)) {
      // set undefined fields related to environments when manual is set
      if (environments.environment || environments.version) {
        form.setFieldsValue({
          environments: {
            environment: undefined,
            version: undefined,
            image: undefined,
          },
        });
      }
      return;
    }

    let matchedEnvironmentByVersion:
      ImageGroup['environmentGroups'][0] | undefined;
    let matchedImageByVersion: Image | undefined;
    const version = form.getFieldValue('environments')?.version;

    // 1. Try exact full name matching (registry/namespace:tag@arch)
    version &&
      _.find(imageGroups, (group) => {
        matchedEnvironmentByVersion = _.find(
          group.environmentGroups,
          (environment) => {
            matchedImageByVersion = _.find(
              environment.images,
              (image) => getImageFullName(image) === version,
            );
            return !!matchedImageByVersion; // break iteration
          },
        );
        return !!matchedEnvironmentByVersion; // break iteration
      });

    // 2. If no exact match, try partial matching
    if (!matchedEnvironmentByVersion && version) {
      const { registryAndNamespace, hasTag, hasArch } =
        parseImageString(version);

      if (!hasArch && hasTag) {
        // version is "registry/namespace:tag" format without architecture
        _.find(imageGroups, (group) => {
          matchedEnvironmentByVersion = _.find(
            group.environmentGroups,
            (environment) => {
              matchedImageByVersion = _.find(environment.images, (image) => {
                const fullName = getImageFullName(image);
                // Match by removing architecture from fullName
                return (
                  removeArchitectureFromImageFullName(fullName) === version
                );
              });
              return !!matchedImageByVersion;
            },
          );
          return !!matchedEnvironmentByVersion;
        });
      } else if (!hasTag) {
        // version is "registry/namespace" format (no tag, no architecture)
        // Select the latest version (first image in sorted array)
        _.find(imageGroups, (group) => {
          matchedEnvironmentByVersion = _.find(
            group.environmentGroups,
            (environment) => {
              if (environment.environmentName === registryAndNamespace) {
                // images are already sorted by version (latest first)
                matchedImageByVersion = environment.images[0];
                return true;
              }
              return false;
            },
          );
          return !!matchedEnvironmentByVersion;
        });
      }
    }

    // if matchedEnvironmentByVersion is not existed, select first values
    let nextEnvironment: ImageGroup['environmentGroups'][0] | undefined;
    let nextImage: Image | undefined;
    if (matchedEnvironmentByVersion) {
      nextEnvironment = matchedEnvironmentByVersion;
      nextImage = matchedImageByVersion;
    } else if (form.getFieldValue(['environments', 'environment'])) {
      _.find(imageGroups, (group) => {
        nextEnvironment = _.find(group.environmentGroups, (environment) => {
          return (
            environment.environmentName ===
            form.getFieldValue(['environments', 'environment'])
          );
        });
        nextImage = nextEnvironment?.images[0];
        return !!nextEnvironment;
      });
    }

    if (!nextEnvironment || !nextImage) {
      nextEnvironment = imageGroups[0]?.environmentGroups[0];
      nextImage = nextEnvironment?.images[0];
    }

    const customizedImageTag = _.find(
      nextImage?.labels,
      (item) =>
        item !== null && item?.key === 'ai.backend.customized-image.name',
    )?.value;

    if (nextImage) {
      if (
        !matchedEnvironmentByVersion &&
        loginConfig.allow_manual_image_name_for_session &&
        version
      ) {
        form.setFieldsValue({
          environments: {
            environment: undefined,
            version: undefined,
            image: undefined,
            manual: version,
            customizedTag: customizedImageTag ?? undefined,
          },
        });
      } else {
        form.setFieldsValue({
          environments: {
            environment: nextEnvironment.environmentName,
            version: getImageFullName(nextImage),
            image: nextImage,
            customizedTag: customizedImageTag ?? undefined,
          },
        });
      }
    } else if (loginConfig.allow_manual_image_name_for_session) {
      // if no image is available, only set manual if it's allowed
      form.setFieldValue(['environments', 'manual'], version);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [environments?.version, environments?.manual]); // environments?.environment,

  const renderAcceleratorTokens = (
    accelerators: string[],
    highlightKeyword?: string,
  ) =>
    _.map(accelerators, (accelerator) => (
      <Token
        key={`accelerator-${accelerator}`}
        label={accelerator}
        isLabelHidden
        endContent={
          highlightKeyword === undefined ? (
            accelerator
          ) : (
            <BAITextHighlighter keyword={highlightKeyword}>
              {accelerator}
            </BAITextHighlighter>
          )
        }
      />
    ));

  const dedicatedEnvironmentGroups = _.filter(
    _.flatMap(imageGroups, (group) => group.environmentGroups),
    (environmentGroup) => !_.isEmpty(environmentGroup.dedicatedAccelerators),
  );

  const renderEnvironmentOption = (
    environmentGroup: ImageGroup['environmentGroups'][0],
    optionValue: string,
  ) => {
    const firstImage = environmentGroup.images[0];
    const currentMetaImageInfo =
      metadata?.imageInfo[environmentGroup.environmentName.split('/')?.[2]];

    const extraFilterValues: string[] = [];
    let environmentPrefixTag = null;
    if (
      environmentGroup.prefix &&
      !['lablup', 'cloud', 'stable'].includes(environmentGroup.prefix)
    ) {
      extraFilterValues.push(environmentGroup.prefix);
      environmentPrefixTag = (
        <Token
          color="purple"
          label={environmentGroup.prefix}
          isLabelHidden
          endContent={environmentGroup.prefix}
        />
      );
    }

    const tagsFromMetaImageInfoLabel = _.map(
      currentMetaImageInfo?.label,
      (label) => {
        if (_.isUndefined(label.category) && label.tag && label.color) {
          extraFilterValues.push(label.tag);
          // `label.color` is a runtime string from the image
          // metadata JSON; unknown values fall back to default.
          return (
            <Token
              key={label.tag}
              color={tokenColorForTagColor(label.color)}
              label={label.tag}
              isLabelHidden
              endContent={label.tag}
            />
          );
        }
        return null;
      },
    );
    extraFilterValues.push(...environmentGroup.dedicatedAccelerators);
    return (
      <SelectOption
        key={optionValue}
        value={optionValue}
        // The prefix/meta token texts live in Token props, so
        // the accessible/search label restates them (FR-3544).
        label={_.compact([
          environmentGroup.displayName,
          ...extraFilterValues,
        ]).join(' | ')}
        filterValue={
          environmentGroup.displayName + '\t' + extraFilterValues.join('\t')
        }
      >
        <BAIFlex direction="row" justify="between">
          <BAIFlex direction="row" align="center" gap="xs">
            <BAIImageMetaIcon
              image={getImageFullName(firstImage) || ''}
              style={{
                width: 15,
                height: 15,
              }}
            />
            {environmentGroup.displayName}
          </BAIFlex>
          <BAIFlex
            direction="row"
            // set specific class name to handle flex wrap using css
            className={isDarkMode ? 'tag-wrap-dark' : 'tag-wrap-light'}
            // style={{ flex: 1 }}
            style={{
              marginLeft: token('--spacing-2'),
              flexShrink: 1,
            }}
            gap="xs"
          >
            {environmentPrefixTag}
            {tagsFromMetaImageInfoLabel}
            {renderAcceleratorTokens(environmentGroup.dedicatedAccelerators)}
          </BAIFlex>
        </BAIFlex>
      </SelectOption>
    );
  };

  return (
    <>
      {/* The environment and version selects are one field. */}
      <BAIFlex direction="column" align="stretch" gap="xs">
        <Form.Item
          className="image-environment-select-form-item"
          // The wrapper's gap is the pair's spacing.
          style={{ marginBottom: 0 }}
          name={['environments', 'environment']}
          label={
            <BAIFlex direction="row" align="center" gap="xxs">
              <BAIText
                copyable={{
                  text: getImageFullName(
                    form.getFieldValue(['environments', 'image']),
                  ),
                }}
              >
                {t('session.launcher.Environments')} /{' '}
                {t('session.launcher.Version')}
              </BAIText>
              <DropdownMenu
                button={{
                  label: t('session.launcher.ImageFilter'),
                  icon: (
                    <ArrowUpDown
                      size="1em"
                      style={
                        showDedicatedFirst
                          ? { color: 'var(--color-accent)' }
                          : undefined
                      }
                    />
                  ),
                  isIconOnly: true,
                  variant: 'ghost',
                  size: 'sm',
                }}
                hasChevron={false}
                alignment="start"
              >
                <DropdownMenuCheckboxItem
                  label={t(
                    'session.launcher.ShowAcceleratorDedicatedImagesFirst',
                  )}
                  value={showDedicatedFirst}
                  onChange={setShowDedicatedFirst}
                />
              </DropdownMenu>
            </BAIFlex>
          }
          rules={[
            {
              required: _.isEmpty(environments?.manual),
              message: t('general.ValueRequired', {
                name: t('session.launcher.Environments'),
              }),
            },
          ]}
        >
          <BAISelect
            optionLabelProp="children"
            showSearch={{
              optionFilterProp: 'filterValue',
            }}
            popupMatchSelectWidth={false}
            defaultActiveFirstOption={true}
            onChange={(selectedValue) => {
              const value =
                _.isString(selectedValue) &&
                selectedValue.startsWith(DEDICATED_OPTION_VALUE_PREFIX)
                  ? selectedValue.slice(DEDICATED_OPTION_VALUE_PREFIX.length)
                  : selectedValue;
              // Write the option key (`registry/namespace`) back, not the bare namespace (FR-3499).
              const selectedEnvironmentGroup = _.find(
                _.flatMap(imageGroups, (group) => group.environmentGroups),
                (envGroup) => envGroup.environmentName === value,
              );
              const firstInListImage: Image | undefined =
                selectedEnvironmentGroup?.images[0];
              form.setFieldsValue({
                environments: {
                  environment: selectedEnvironmentGroup?.environmentName ?? '',
                  version: getImageFullName(firstInListImage),
                  image: firstInListImage,
                },
              });
            }}
            disabled={
              loginConfig.allow_manual_image_name_for_session &&
              !_.isEmpty(environments?.manual)
            }
          >
            {[
              showDedicatedFirst && !_.isEmpty(dedicatedEnvironmentGroups) ? (
                <SelectOptGroup
                  key={DEDICATED_OPTION_VALUE_PREFIX}
                  label={t('session.launcher.AcceleratorDedicatedImages')}
                >
                  {_.map(dedicatedEnvironmentGroups, (environmentGroup) =>
                    renderEnvironmentOption(
                      environmentGroup,
                      DEDICATED_OPTION_VALUE_PREFIX +
                        environmentGroup.environmentName,
                    ),
                  )}
                </SelectOptGroup>
              ) : null,
              ..._.map(imageGroups, (group) => (
                <SelectOptGroup key={group.groupName} label={group.groupName}>
                  {_.map(group.environmentGroups, (environmentGroup) =>
                    renderEnvironmentOption(
                      environmentGroup,
                      environmentGroup.environmentName,
                    ),
                  )}
                </SelectOptGroup>
              )),
            ]}
          </BAISelect>
        </Form.Item>
        <Form.Item
          noStyle
          shouldUpdate={(prev, cur) =>
            prev.environments?.environment !== cur.environments?.environment
          }
        >
          {({ getFieldValue }) => {
            let selectedEnvironmentGroup:
              ImageGroup['environmentGroups'][0] | undefined;
            _.find(imageGroups, (group) => {
              return _.find(group.environmentGroups, (environment) => {
                if (
                  environment.environmentName ===
                  getFieldValue('environments')?.environment
                ) {
                  selectedEnvironmentGroup = environment;
                  return true;
                } else {
                  return false;
                }
              });
            });
            return (
              <Form.Item
                className="image-environment-select-form-item"
                name={['environments', 'version']}
                rules={[
                  {
                    required: _.isEmpty(environments?.manual),
                    message: t('general.ValueRequired', {
                      name: t('session.launcher.Version'),
                    }),
                  },
                ]}
              >
                <BAISelect
                  optionLabelProp="children"
                  popupMatchSelectWidth={false}
                  onChange={(value) => {
                    const selectedImage = _.find(images, (image) => {
                      return getImageFullName(image) === value;
                    });
                    form.setFieldValue(
                      ['environments', 'image'],
                      selectedImage,
                    );
                  }}
                  showSearch={{
                    searchValue: versionSearch,
                    onSearch: setVersionSearch,
                    optionFilterProp: 'filterValue',
                  }}
                  disabled={
                    loginConfig.allow_manual_image_name_for_session &&
                    !_.isEmpty(environments?.manual)
                  }
                >
                  {/* BAISelect drops `popupRender` and its string `header` (#11508); a group title is the column header. */}
                  <SelectOptGroup
                    key="version-columns"
                    label={[
                      t('session.launcher.Version'),
                      t('session.launcher.Architecture'),
                      t('session.launcher.Tags'),
                      t('session.launcher.Accelerator'),
                    ].join(' | ')}
                  >
                    {_.map(
                      _.uniqBy(selectedEnvironmentGroup?.images, 'id'),

                      (image) => {
                        const imageFullName = getImageFullName(image);
                        const [version, tag, ...requirements] =
                          image?.tag?.split('-') || ['', '', ''];

                        let metadataTagAlias = metadata?.tagAlias[tag];
                        if (!metadataTagAlias) {
                          for (const [key, replaceString] of Object.entries(
                            metadata?.tagReplace || {},
                          )) {
                            const pattern = new RegExp(key);
                            if (pattern.test(tag)) {
                              metadataTagAlias = tag?.replace(
                                pattern,
                                replaceString,
                              );
                            }
                          }
                          if (!metadataTagAlias) {
                            metadataTagAlias = tag;
                          }
                        }

                        const extraFilterValues: string[] = [];
                        const requirementTags = _.map(
                          _.filter(
                            requirements,
                            (requirement) =>
                              !requirement.startsWith('customized_'),
                          ),
                          (requirement, idx) => (
                            <BAIDoubleToken
                              key={idx}
                              highlightKeyword={versionSearch}
                              values={_.split(
                                metadata?.tagAlias[requirement] || requirement,
                                ':',
                              ).map((str) => {
                                extraFilterValues.push(str);
                                return {
                                  label: str,
                                  color: 'default' as const,
                                };
                              })}
                            />
                          ),
                        );
                        const imageLabels = image?.labels;
                        if (imageLabels) {
                          const customizedImageNameLabelIdx = _.findIndex(
                            imageLabels,
                            (item) =>
                              item !== null &&
                              item?.key === 'ai.backend.customized-image.name',
                          );
                          if (
                            customizedImageNameLabelIdx &&
                            imageLabels[customizedImageNameLabelIdx]
                          ) {
                            const tag =
                              imageLabels[customizedImageNameLabelIdx]?.value ||
                              '';
                            extraFilterValues.push('Customized');
                            extraFilterValues.push(tag);
                            requirementTags.push(
                              <BAIDoubleToken
                                key={requirementTags.length + 1}
                                highlightKeyword={versionSearch}
                                values={[
                                  {
                                    label: 'Customized',
                                    color: 'cyan',
                                  },
                                  {
                                    label: tag ?? '',
                                    color: 'cyan',
                                  },
                                ]}
                              />,
                            );
                          }
                        }
                        // The closed trigger renders a plain string (BAISelect
                        // FR-3544): compute each tag's display facts once, then
                        // derive both the trigger text and the option row from them.
                        const tagFacts = imageNodeTagFacts(
                          image?.tags as Array<{ key: string; value: string }>,
                          image?.labels as Array<{
                            key: string;
                            value: string;
                          }>,
                          tagAlias,
                        );
                        const dedicatedAccelerators =
                          getDedicatedAccelerators(image);
                        const selectedLabel = _.compact([
                          image?.version,
                          image?.architecture,
                          ..._.map(tagFacts, (fact) =>
                            fact.isDouble
                              ? _.trim(
                                  `${fact.keyAlias ?? ''} ${fact.value ?? ''}`,
                                )
                              : fact.aliasedTag,
                          ),
                          ...dedicatedAccelerators,
                        ]).join(' | ');
                        return (
                          <SelectOption
                            key={image?.id}
                            value={imageFullName}
                            label={selectedLabel}
                            filterValue={[
                              version,
                              metadataTagAlias,
                              image?.architecture,
                              ...extraFilterValues,
                              ...dedicatedAccelerators,
                            ].join('\t')}
                          >
                            <BAIFlex direction="row" wrap="wrap" gap="xxs">
                              <BAITextHighlighter keyword={versionSearch}>
                                {image?.version}
                              </BAITextHighlighter>
                              <ImageMetaDivider />
                              <BAITextHighlighter keyword={versionSearch}>
                                {image?.architecture}
                              </BAITextHighlighter>
                              {!_.isEmpty(tagFacts) ? (
                                <>
                                  <ImageMetaDivider />
                                  <ImageTagTokens
                                    facts={tagFacts}
                                    highlightKeyword={versionSearch}
                                  />
                                </>
                              ) : null}
                              {!_.isEmpty(dedicatedAccelerators) ? (
                                <>
                                  <ImageMetaDivider />
                                  {renderAcceleratorTokens(
                                    dedicatedAccelerators,
                                    versionSearch,
                                  )}
                                </>
                              ) : null}
                            </BAIFlex>
                          </SelectOption>
                        );
                      },
                    )}
                  </SelectOptGroup>
                </BAISelect>
              </Form.Item>
            );
          }}
        </Form.Item>
      </BAIFlex>
      <Form.Item
        label={t('session.launcher.ManualImageName')}
        name={['environments', 'manual']}
        style={{
          display: loginConfig.allow_manual_image_name_for_session
            ? 'block'
            : 'none',
        }}
      >
        <BAITextInput
          aria-label={t('session.launcher.ManualImageName')}
          hasClear
          onChange={(value) => {
            if (!_.isEmpty(value)) {
              form.setFieldsValue({
                environments: {
                  environment: undefined,
                  version: undefined,
                  image: undefined,
                },
              });
            } else {
            }
          }}
        />
      </Form.Item>
      <Form.Item noStyle hidden name={['environments', 'image']}>
        <BAITextInput aria-label={t('session.launcher.Environments')} />
      </Form.Item>
    </>
  );
};

export default ImageEnvironmentSelectFormItems;
