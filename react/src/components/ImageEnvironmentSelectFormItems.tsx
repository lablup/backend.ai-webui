/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ImageEnvironmentSelectFormItemsQuery,
  ImageEnvironmentSelectFormItemsQuery$data,
} from '../__generated__/ImageEnvironmentSelectFormItemsQuery.graphql';
import { Form } from '../form-engine';
import {
  compareImageVersions,
  getImageFullName,
  isPrivateImage,
  localeCompare,
  parseImageString,
  removeArchitectureFromImageFullName,
} from '../helper';
import { useBackendAIImageMetaData } from '../hooks';
import { useBAISettingUserState } from '../hooks/useBAISetting';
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
} from 'backend.ai-ui';
import {
  compact,
  filter as lodashFilter,
  find,
  findIndex,
  flatMap,
  groupBy,
  includes,
  isEmpty,
  isString,
  isUndefined,
  last,
  map,
  sortBy,
  split,
  trim,
  uniq,
  uniqBy,
} from 'lodash-es';
import { ArrowUpDown } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type Image = NonNullable<
  NonNullable<ImageEnvironmentSelectFormItemsQuery$data>['images']
>[0];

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
  if (includes(image?.supported_accelerators, '*')) return [];
  return uniq(
    lodashFilter(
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

  const imageEnvironmentSelectFormItemsVariables =
    loginConfig.showNonInstalledImages ? {} : { installed: true };
  // TODO(needs-backend): #10300 `ImageV2Filter` has no installed-on-an-agent filter and ImageV2 has
  // no registry, tag, version or installed field, so the launcher stays on `images`.
  const { images } = useLazyLoadQuery<ImageEnvironmentSelectFormItemsQuery>(
    graphql`
      query ImageEnvironmentSelectFormItemsQuery($installed: Boolean) {
        images(is_installed: $installed) {
          id
          humanized_name
          tag
          registry
          architecture
          digest
          installed
          resource_limits {
            key
            min
            max
          }
          labels {
            key
            value
          }
          namespace
          base_image_name
          tags {
            key
            value
          }
          version
          supported_accelerators
        }
      }
    `,
    imageEnvironmentSelectFormItemsVariables,
    {
      fetchPolicy: 'store-and-network',
    },
  );

  const imageGroups: ImageGroup[] = sortBy(
    map(
      groupBy(
        lodashFilter(images, (image) => {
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
          environmentGroups: sortBy(
            map(
              // sub group by using (environment) `name` property of image info
              groupBy(images, (image) => {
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
                  (last(environmentName.split('/')) as string);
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
                    ? sortBy(sortedImages, (image) =>
                        isEmpty(getDedicatedAccelerators(image)) ? 1 : 0,
                      )
                    : sortedImages,
                  dedicatedAccelerators: uniq(
                    flatMap(images, (image) => getDedicatedAccelerators(image)),
                  ),
                };
              },
            ),
            showDedicatedFirst
              ? [
                  (item) => (isEmpty(item.dedicatedAccelerators) ? 1 : 0),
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
    if (!isEmpty(environments?.manual)) {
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
      find(imageGroups, (group) => {
        matchedEnvironmentByVersion = find(
          group.environmentGroups,
          (environment) => {
            matchedImageByVersion = find(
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
        find(imageGroups, (group) => {
          matchedEnvironmentByVersion = find(
            group.environmentGroups,
            (environment) => {
              matchedImageByVersion = find(environment.images, (image) => {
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
        find(imageGroups, (group) => {
          matchedEnvironmentByVersion = find(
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
      find(imageGroups, (group) => {
        nextEnvironment = find(group.environmentGroups, (environment) => {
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

    const customizedImageTag = find(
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
    map(accelerators, (accelerator) => (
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

  const dedicatedEnvironmentGroups = lodashFilter(
    flatMap(imageGroups, (group) => group.environmentGroups),
    (environmentGroup) => !isEmpty(environmentGroup.dedicatedAccelerators),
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

    const tagsFromMetaImageInfoLabel = map(
      currentMetaImageInfo?.label,
      (label) => {
        if (isUndefined(label.category) && label.tag && label.color) {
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
        label={compact([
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
              required: isEmpty(environments?.manual),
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
                isString(selectedValue) &&
                selectedValue.startsWith(DEDICATED_OPTION_VALUE_PREFIX)
                  ? selectedValue.slice(DEDICATED_OPTION_VALUE_PREFIX.length)
                  : selectedValue;
              // Write the option key (`registry/namespace`) back, not the bare namespace (FR-3499).
              const selectedEnvironmentGroup = find(
                flatMap(imageGroups, (group) => group.environmentGroups),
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
              !isEmpty(environments?.manual)
            }
          >
            {[
              showDedicatedFirst && !isEmpty(dedicatedEnvironmentGroups) ? (
                <SelectOptGroup
                  key={DEDICATED_OPTION_VALUE_PREFIX}
                  label={t('session.launcher.AcceleratorDedicatedImages')}
                >
                  {map(dedicatedEnvironmentGroups, (environmentGroup) =>
                    renderEnvironmentOption(
                      environmentGroup,
                      DEDICATED_OPTION_VALUE_PREFIX +
                        environmentGroup.environmentName,
                    ),
                  )}
                </SelectOptGroup>
              ) : null,
              ...map(imageGroups, (group) => (
                <SelectOptGroup key={group.groupName} label={group.groupName}>
                  {map(group.environmentGroups, (environmentGroup) =>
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
            find(imageGroups, (group) => {
              return find(group.environmentGroups, (environment) => {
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
                    required: isEmpty(environments?.manual),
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
                    const selectedImage = find(images, (image) => {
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
                    !isEmpty(environments?.manual)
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
                    {map(
                      uniqBy(selectedEnvironmentGroup?.images, 'id'),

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
                        const requirementTags = map(
                          lodashFilter(
                            requirements,
                            (requirement) =>
                              !requirement.startsWith('customized_'),
                          ),
                          (requirement, idx) => (
                            <BAIDoubleToken
                              key={idx}
                              highlightKeyword={versionSearch}
                              values={split(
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
                          const customizedImageNameLabelIdx = findIndex(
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
                        const selectedLabel = compact([
                          image?.version,
                          image?.architecture,
                          ...map(tagFacts, (fact) =>
                            fact.isDouble
                              ? trim(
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
                              {!isEmpty(tagFacts) ? (
                                <>
                                  <ImageMetaDivider />
                                  <ImageTagTokens
                                    facts={tagFacts}
                                    highlightKeyword={versionSearch}
                                  />
                                </>
                              ) : null}
                              {!isEmpty(dedicatedAccelerators) ? (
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
            if (!isEmpty(value)) {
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
