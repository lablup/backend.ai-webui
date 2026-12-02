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
import { useResourceSlotsDetails } from '../hooks/backendai';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useThemeMode } from '../hooks/useThemeMode';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import { ImageMetaDivider, ImageTagTokens } from './ImageTags';
import { NON_ACCELERATOR_SLOTS } from './SessionFormItems/resourceAllocationRules';
import { Divider } from '@lablup/ui-common/Divider';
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
import * as _ from 'lodash-es';
import { ArrowUpDown } from 'lucide-react';
import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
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
  const resourceGroup: string | undefined = Form.useWatch(['resourceGroup'], {
    form,
    preserve: true,
  });
  const { resourceSlotsInRG } = useResourceSlotsDetails(
    resourceGroup || undefined,
  );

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

  const dedicatedEnvironmentGroups = _.sortBy(
    _.filter(
      _.flatMap(imageGroups, (group) => group.environmentGroups),
      (environmentGroup) => !_.isEmpty(environmentGroup.dedicatedAccelerators),
    ),
    (environmentGroup) => environmentGroup.displayName,
  );

  // Undefined until a resource group is chosen and its slots load: an empty group would
  // fetch every group's slots.
  const acceleratorSlotNamesInRG =
    resourceGroup && resourceSlotsInRG
      ? _.difference(_.keys(resourceSlotsInRG), NON_ACCELERATOR_SLOTS)
      : undefined;
  // A generic image runs anywhere; a dedicated one only where the group has its accelerator
  // (same prefix match as `getSupportedAcceleratorTypes` in resourceAllocationRules.ts).
  const canRunInResourceGroup = (image: Image | undefined) => {
    const dedicatedAccelerators = getDedicatedAccelerators(image);
    return (
      _.isEmpty(dedicatedAccelerators) ||
      _.some(dedicatedAccelerators, (prefix) =>
        _.some(acceleratorSlotNamesInRG, (slotName) =>
          slotName.split('.')[0].startsWith(prefix),
        ),
      )
    );
  };
  // The first listed option the resource group can run, in the select's own order.
  const getDefaultPick = () => {
    const listedEnvironmentGroups = [
      ...(showDedicatedFirst ? dedicatedEnvironmentGroups : []),
      ..._.flatMap(imageGroups, (group) => group.environmentGroups),
    ];
    for (const environmentGroup of listedEnvironmentGroups) {
      const image = _.find(environmentGroup.images, canRunInResourceGroup);
      if (image) return { environmentGroup, image };
    }
    const environmentGroup = imageGroups[0]?.environmentGroups[0];
    return environmentGroup
      ? { environmentGroup, image: environmentGroup.images[0] }
      : undefined;
  };

  const getCustomizedTag = (image: Image | undefined) =>
    _.find(
      image?.labels,
      (item) =>
        item !== null && item?.key === 'ai.backend.customized-image.name',
    )?.value ?? undefined;

  // The version the default pick wrote, while the field still holds it; a user's pick clears it.
  const autoSelectedVersionRef = useRef<string | undefined>(undefined);
  const applyDefaultPick = (pick: ReturnType<typeof getDefaultPick>) => {
    if (!pick?.image) return;
    const version = getImageFullName(pick.image);
    autoSelectedVersionRef.current = version;
    form.setFieldsValue({
      environments: {
        environment: pick.environmentGroup.environmentName,
        version,
        image: pick.image,
        customizedTag: getCustomizedTag(pick.image),
      },
    });
  };

  // If not initial value, select first value
  // auto select when relative field is changed
  const syncEnvironments = useEffectEvent(() => {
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

    let defaultPick: ReturnType<typeof getDefaultPick>;
    if (!nextEnvironment || !nextImage) {
      defaultPick = getDefaultPick();
      nextEnvironment = defaultPick?.environmentGroup;
      nextImage = defaultPick?.image;
    }

    const customizedImageTag = getCustomizedTag(nextImage);

    if (nextImage) {
      if (
        !matchedEnvironmentByVersion &&
        loginConfig.allow_manual_image_name_for_session &&
        version
      ) {
        autoSelectedVersionRef.current = undefined;
        form.setFieldsValue({
          environments: {
            environment: undefined,
            version: undefined,
            image: undefined,
            manual: version,
            customizedTag: customizedImageTag,
          },
        });
      } else if (defaultPick) {
        applyDefaultPick(defaultPick);
      } else {
        const nextVersion = getImageFullName(nextImage);
        // Writing the version re-runs this; keep the mark while it still holds the default.
        if (nextVersion !== autoSelectedVersionRef.current) {
          autoSelectedVersionRef.current = undefined;
        }
        form.setFieldsValue({
          environments: {
            environment: nextEnvironment?.environmentName,
            version: nextVersion,
            image: nextImage,
            customizedTag: customizedImageTag,
          },
        });
      }
    } else if (loginConfig.allow_manual_image_name_for_session) {
      // if no image is available, only set manual if it's allowed
      form.setFieldValue(['environments', 'manual'], version);
    }
  });

  useEffect(() => {
    syncEnvironments();
  }, [environments?.version, environments?.manual]);

  // Re-pick the default when it changes (the group's slots, the toggle, the image list), only
  // while the field still holds the earlier default. A group still loading keeps it as is.
  const reselectDefaultEnvironment = useEffectEvent(() => {
    const autoSelectedVersion = autoSelectedVersionRef.current;
    if (
      !autoSelectedVersion ||
      (resourceGroup && !acceleratorSlotNamesInRG) ||
      form.getFieldValue(['environments', 'version']) !== autoSelectedVersion
    ) {
      return;
    }
    const pick = getDefaultPick();
    if (pick?.image && getImageFullName(pick.image) !== autoSelectedVersion) {
      applyDefaultPick(pick);
    }
  });

  const defaultPickImage = getDefaultPick()?.image;
  // `null` while the group's slots load, so the loaded pick always counts as a change.
  const defaultPickKey =
    resourceGroup && !acceleratorSlotNamesInRG
      ? null
      : defaultPickImage
        ? getImageFullName(defaultPickImage)
        : undefined;
  useEffect(() => {
    reselectDefaultEnvironment();
  }, [defaultPickKey]);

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
              autoSelectedVersionRef.current = undefined;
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
                    autoSelectedVersionRef.current = undefined;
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
                  popupRender={(menu) => (
                    <>
                      <BAIFlex
                        style={{
                          fontWeight: token('--font-weight-semibold'),
                          paddingLeft: token('--spacing-3'),
                        }}
                      >
                        {t('session.launcher.Version')}
                        <Divider orientation="vertical" />
                        {t('session.launcher.Architecture')}
                        <Divider orientation="vertical" />
                        {t('session.launcher.Tags')}
                      </BAIFlex>
                      <Divider style={{ margin: '8px 0' }} />
                      {menu}
                    </>
                  )}
                  disabled={
                    loginConfig.allow_manual_image_name_for_session &&
                    !_.isEmpty(environments?.manual)
                  }
                >
                  {_.map(
                    _.uniqBy(selectedEnvironmentGroup?.images, 'id'),

                    (image) => {
                      const imageFullName = getImageFullName(image);
                      const [version, tag, ...requirements] = image?.tag?.split(
                        '-',
                      ) || ['', '', ''];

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
                              return { label: str, color: 'default' as const };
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
                        image?.labels as Array<{ key: string; value: string }>,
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
