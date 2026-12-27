/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PresetValueFieldsImageQuery } from '../__generated__/PresetValueFieldsImageQuery.graphql';
import type { PresetValueFieldsQuery } from '../__generated__/PresetValueFieldsQuery.graphql';
import { Form } from '../form-engine';
import { getImageFullName } from '../helper';
import { toSlotQuantity } from '../helper/deploymentRevisionJson';
import {
  buildPresetOverrideDraft,
  effectiveStartCommand,
  parseSizeInBytes,
  type PresetBase,
  type PresetOverrideRow,
  type PresetOverrideValues,
} from '../helper/presetValueOverrides';
import {
  getExtraArgsEnvName,
  parseStoredExtraArgs,
} from '../helper/runtimeParameterArgs';
import { toExactSizeInput } from '../helper/toExactSizeInput';
import { useResourceSlotsDetails } from '../hooks/backendai';
import { useRuntimeParameterSchema } from '../hooks/useRuntimeParameterSchema';
import { useCommonEnvVarConfigs } from '../hooks/useVariantConfigs';
import EnvVarFormList from './EnvVarFormList';
import ImageEnvironmentSelectFormItems from './ImageEnvironmentSelectFormItems';
import type { PresetValueOverridesHandle } from './PresetValueOverrides';
import RuntimeParameterFormSection, {
  type RuntimeCustomParamRow,
} from './RuntimeParameterFormSection';
import { Button } from '@lablup/ui-common/Button';
import { Divider } from '@lablup/ui-common/Divider';
import {
  BAICheckboxInput,
  BAIDynamicUnitInputNumber,
  BAIFlex,
  BAINumberInput,
  BAISelect,
  BAISkeleton,
  BAIText,
  BAITextArea,
  BAITextInput,
  safeDecodeUuid,
  useBAILogger,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

interface PresetValueFieldsProps {
  presetId: string;
  projectId?: string | null;
  onChangedCountChange: (count: number) => void;
  /** Called when a value cannot be sent, so the list can be shown. */
  onInvalid: () => void;
  ref?: React.Ref<PresetValueOverridesHandle>;
}

/** A size as the unit inputs write it, or '' for text that is not a size. */
const unitText = (quantity: string) => {
  const bytes = parseSizeInBytes(quantity);
  return bytes === undefined ? '' : toExactSizeInput(String(bytes));
};

/** A row of the list: the preset's value, or its input once "Change" is pressed. */
const OverrideRow: React.FC<{
  label: string;
  presetText: ReactNode;
  isEditing: boolean;
  onEdit: () => void;
  onRevert: () => void;
  children: ReactNode;
}> = ({ label, presetText, isEditing, onEdit, onRevert, children }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      <Divider />
      <BAIFlex justify="between" align="center" gap="sm" wrap="wrap">
        <BAIText strong>{label}</BAIText>
        {isEditing ? (
          <Button
            variant="secondary"
            size="sm"
            label={t('deployment.RevertToPresetValue')}
            aria-label={`${label}: ${t('deployment.RevertToPresetValue')}`}
            onClick={onRevert}
          />
        ) : (
          <Button
            variant="secondary"
            size="sm"
            label={t('general.Change')}
            aria-label={`${label}: ${t('general.Change')}`}
            onClick={onEdit}
          />
        )}
      </BAIFlex>
      {isEditing ? children : null}
      <BAIText type="secondary" style={{ wordBreak: 'break-word' }}>
        {isEditing ? `${t('deployment.PresetValue')}: ` : null}
        {presetText || '-'}
      </BAIText>
    </BAIFlex>
  );
};

/** The rows of `PresetValueOverrides`. Suspends on the preset's values. */
const PresetValueFields: React.FC<PresetValueFieldsProps> = ({
  presetId,
  projectId,
  onChangedCountChange,
  onInvalid,
  ref,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const relayEnvironment = useRelayEnvironment();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const commonEnvVars = useCommonEnvVarConfigs();

  const { deploymentRevisionPreset: preset } =
    useLazyLoadQuery<PresetValueFieldsQuery>(
      graphql`
        query PresetValueFieldsQuery($id: UUID!) {
          deploymentRevisionPreset(id: $id) {
            id
            imageId
            image {
              registryHost
              image
              tag
              architecture
            }
            clusterMode
            clusterSize
            resourceOpts
            resourceSlots {
              slotName
              quantity
            }
            environ
            presetValues {
              runtimeVariantPresetId
              value
            }
            startupCommand
            modelDefinition
            runtimeVariant {
              name
              readsVfolderConfigFiles
              defaultModelDefinition
            }
          }
        }
      `,
      { id: presetId },
      { fetchPolicy: 'store-or-network' },
    );

  const variantName = preset?.runtimeVariant?.name ?? '';
  const hasRuntimeParams = !preset?.runtimeVariant?.readsVfolderConfigFiles;
  const groups = useRuntimeParameterSchema(variantName);
  const params = (groups ?? []).flatMap((group) => group.params);

  const slots = (preset?.resourceSlots ?? []).map((slot) => ({
    slotName: slot.slotName,
    quantity: String(slot.quantity),
  }));
  const isBinary = (slotName: string) =>
    !!mergedResourceSlots[slotName]?.number_format.binary || slotName === 'mem';
  const slotLabel = (slotName: string) =>
    mergedResourceSlots[slotName]?.human_readable_name ?? slotName;
  const slotText = _.fromPairs(
    slots.map(({ slotName, quantity }) => [
      slotName,
      isBinary(slotName)
        ? unitText(quantity) || quantity
        : String(Number(quantity)),
    ]),
  );
  const shmem = (preset?.resourceOpts as { shmem?: unknown } | null)?.shmem;
  const environ = _.mapValues(
    (preset?.environ ?? {}) as Record<string, unknown>,
    (value) => String(value ?? ''),
  );
  const extraArgsName = getExtraArgsEnvName(variantName);
  const base: PresetBase = {
    imageId: preset?.imageId ?? '',
    // The text the image selectors use, which `Image.name` need not be.
    imageFullName: preset?.image
      ? getImageFullName({
          registry: preset.image.registryHost,
          namespace: preset.image.image,
          tag: preset.image.tag ?? '',
          architecture: preset.image.architecture,
        })
      : undefined,
    clusterMode:
      preset?.clusterMode === 'MULTI_NODE' ? 'MULTI_NODE' : 'SINGLE_NODE',
    clusterSize: preset?.clusterSize ?? 1,
    slots,
    slotText,
    shmemText: shmem ? unitText(String(shmem)) : '',
    environ,
    presetValues: preset?.presetValues ?? [],
    runtimeVariantName: variantName,
    startCommand: effectiveStartCommand(
      preset?.startupCommand,
      preset?.modelDefinition,
      preset?.runtimeVariant?.defaultModelDefinition,
    ),
  };
  const presetEnvNames = Object.keys(environ).filter(
    (name) => name !== extraArgsName,
  );
  const hasAccelerator = slots.some(
    ({ slotName }) => slotName !== 'cpu' && slotName !== 'mem',
  );
  const acceleratorOptions = Object.entries(mergedResourceSlots)
    .filter(([name]) => name !== 'cpu' && name !== 'mem')
    .map(([name, slot]) => ({
      value: name,
      label: slot?.human_readable_name ?? name,
    }));

  const [form] = Form.useForm<PresetOverrideValues>();
  const [editingRows, setEditingRows] = useState<PresetOverrideRow[]>([]);
  // The image inputs fill themselves in; only what the user picks or types counts.
  const [isImagePicked, setIsImagePicked] = useState(false);
  // Picking the already filled item changes nothing, so it can be ticked.
  const [isFilledImageUsed, setIsFilledImageUsed] = useState(false);
  const environments = Form.useWatch('environments', {
    form,
    preserve: true,
  });
  const [touchedKeys, setTouchedKeys] = useState<Set<string>>(new Set());
  const [customRows, setCustomRows] = useState<RuntimeCustomParamRow[]>([]);
  const watched = Form.useWatch([], { form, preserve: true });
  const addedSlotType = Form.useWatch('addedSlotType', {
    form,
    preserve: true,
  });

  const draftOf = (values: PresetOverrideValues) =>
    buildPresetOverrideDraft({
      base,
      editingRows:
        isImagePicked || isFilledImageUsed
          ? editingRows
          : editingRows.filter((row) => row !== 'image'),
      values,
      params,
      touchedKeys,
      customRows,
    });
  const changedCount = draftOf(watched ?? {}).changedRows.length;
  const reportCount = useEffectEvent(onChangedCountChange);
  useEffect(() => {
    reportCount(changedCount);
  }, [changedCount]);

  const resolveImageId = async (name: string) => {
    const [reference, architecture] = name.split('@');
    const result = await fetchQuery<PresetValueFieldsImageQuery>(
      relayEnvironment,
      graphql`
        query PresetValueFieldsImageQuery(
          $projectId: UUID!
          $filter: ImageFilter
        ) {
          project(id: $projectId) {
            images(filter: $filter, limit: 1) {
              items {
                entityId
              }
            }
          }
        }
      `,
      {
        projectId: projectId ?? '',
        filter: {
          name: { equals: reference },
          ...(architecture ? { architecture: { equals: architecture } } : {}),
        },
      },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    return result?.project?.images.items[0]?.entityId;
  };

  useImperativeHandle(ref, () => ({
    getOverrides: async () => {
      if (editingRows.length === 0) return {};
      try {
        await form.validateFields();
      } catch {
        onInvalid();
        return null;
      }
      const { overrides, manualImageName } = draftOf(form.getFieldsValue(true));
      if (!manualImageName) return overrides;
      let imageId: string | undefined;
      try {
        imageId = await resolveImageId(manualImageName);
      } catch (error) {
        logger.error('failed to resolve manual image reference', error);
      }
      if (!imageId) {
        onInvalid();
        form.setFields([
          {
            name: ['environments', 'manual'],
            errors: [t('modelService.ManualImageNotFound')],
          },
        ]);
        return null;
      }
      return { ...overrides, imageId: safeDecodeUuid(imageId) };
    },
  }));

  const rowProps = (
    row: PresetOverrideRow,
    fieldNames: Array<keyof PresetOverrideValues>,
  ) => ({
    isEditing: editingRows.includes(row),
    onEdit: () => setEditingRows([...editingRows, row]),
    onRevert: () => {
      setEditingRows(editingRows.filter((other) => other !== row));
      if (row === 'image') {
        setIsImagePicked(false);
        setIsFilledImageUsed(false);
      }
      form.resetFields(fieldNames);
    },
  });

  // The inputs hold another image than the preset's before anything is picked.
  const filledImageId = environments?.image?.id;
  const isOtherImageFilled =
    !environments?.manual &&
    !!filledImageId &&
    safeDecodeUuid(filledImageId) !== base.imageId;
  const isPresetImageUnlisted =
    editingRows.includes('image') &&
    !isImagePicked &&
    (!!environments?.manual || isOtherImageFilled);

  const clusterModeLabel = {
    SINGLE_NODE: t('session.launcher.SingleNode'),
    MULTI_NODE: t('session.launcher.MultiNode'),
  };

  if (!preset) {
    return (
      <BAIText type="secondary">
        {t('deployment.PresetValuesNotReadable')}
      </BAIText>
    );
  }

  return (
    <Form<PresetOverrideValues>
      form={form}
      component={false}
      layout="vertical"
      onValuesChange={(changed) => {
        const image = changed.environments;
        if (!image) return;
        // Emptying the typed name picks nothing: the selectors fill themselves.
        const isNameEmptied = 'manual' in image && !image.manual?.trim();
        setIsImagePicked(!isNameEmptied);
        if (isNameEmptied) setIsFilledImageUsed(false);
      }}
      initialValues={{
        environments: base.imageFullName ? { version: base.imageFullName } : {},
        slots: slotText,
        shmem: base.shmemText,
        clusterMode: base.clusterMode,
        clusterSize: base.clusterSize,
        environ,
        startCommand: base.startCommand,
      }}
    >
      <BAIFlex
        direction="column"
        align="stretch"
        gap="sm"
        style={{ paddingTop: 'var(--spacing-3)' }}
      >
        <OverrideRow
          label={t('deployment.Image')}
          presetText={
            base.imageFullName ?? t('deployment.PresetImageNotReadable')
          }
          {...rowProps('image', ['environments'])}
        >
          {isPresetImageUnlisted ? (
            <BAIText type="warning">
              {t('deployment.PresetImageNotListed')}
            </BAIText>
          ) : null}
          {isPresetImageUnlisted && isOtherImageFilled ? (
            <BAICheckboxInput
              value={isFilledImageUsed}
              onChange={setIsFilledImageUsed}
            >
              {t('deployment.UseSelectedImage')}
            </BAICheckboxInput>
          ) : null}
          <Suspense fallback={<BAISkeleton />}>
            <ImageEnvironmentSelectFormItems
              projectId={projectId ?? undefined}
            />
          </Suspense>
        </OverrideRow>
        <OverrideRow
          label={t('deployment.Resources')}
          presetText={slots
            .map(
              ({ slotName }) => `${slotLabel(slotName)} ${slotText[slotName]}`,
            )
            .join(', ')}
          {...rowProps('resources', [
            'slots',
            'addedSlotType',
            'addedSlotQuantity',
          ])}
        >
          {slots.map(({ slotName }) => (
            <Form.Item
              key={slotName}
              name={['slots', slotName]}
              label={slotLabel(slotName)}
              rules={[{ required: true }]}
            >
              {isBinary(slotName) ? (
                <BAIDynamicUnitInputNumber />
              ) : (
                <BAINumberInput min={0} width="100%" />
              )}
            </Form.Item>
          ))}
          {!hasAccelerator && acceleratorOptions.length > 0 ? (
            <BAIFlex gap="xs" align="end">
              <Form.Item
                name="addedSlotType"
                label={t('deployment.AddAccelerator')}
                style={{ flex: 1 }}
                dependencies={['addedSlotQuantity']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: async (_rule: unknown, type?: string) => {
                      const amount = getFieldValue('addedSlotQuantity');
                      if (!type && amount) {
                        throw new Error(
                          t('deployment.AcceleratorTypeRequired'),
                        );
                      }
                    },
                  }),
                ]}
              >
                <BAISelect
                  allowClear
                  options={acceleratorOptions}
                  onChange={(next) => {
                    // A count and a size are not the same text.
                    if (
                      addedSlotType &&
                      isBinary(addedSlotType) !== isBinary(String(next))
                    ) {
                      form.resetFields(['addedSlotQuantity']);
                    }
                  }}
                />
              </Form.Item>
              <Form.Item
                name="addedSlotQuantity"
                label={t('deployment.AcceleratorAmount')}
                style={{ flex: 1 }}
                dependencies={['addedSlotType']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: async (_rule: unknown, amount?: unknown) => {
                      if (
                        getFieldValue('addedSlotType') &&
                        !(amount && Number(toSlotQuantity(String(amount))) > 0)
                      ) {
                        throw new Error(
                          t('deployment.AcceleratorAmountRequired'),
                        );
                      }
                    },
                  }),
                ]}
              >
                {addedSlotType && isBinary(addedSlotType) ? (
                  <BAIDynamicUnitInputNumber
                    label={t('deployment.AcceleratorAmount')}
                    defaultUnit="g"
                  />
                ) : (
                  <BAINumberInput min={0} width="100%" />
                )}
              </Form.Item>
            </BAIFlex>
          ) : null}
        </OverrideRow>
        <OverrideRow
          label={t('resourcePreset.SharedMemory')}
          presetText={base.shmemText || String(shmem ?? '')}
          {...rowProps('shmem', ['shmem'])}
        >
          <Form.Item
            name="shmem"
            rules={[
              {
                required: !!base.shmemText,
                message: t('general.ValueRequired', {
                  name: t('resourcePreset.SharedMemory'),
                }),
              },
            ]}
          >
            <BAIDynamicUnitInputNumber
              aria-label={t('resourcePreset.SharedMemory')}
            />
          </Form.Item>
        </OverrideRow>
        <OverrideRow
          label={t('adminDeploymentPreset.Cluster')}
          presetText={`${clusterModeLabel[base.clusterMode]}, ${base.clusterSize}`}
          {...rowProps('cluster', ['clusterMode', 'clusterSize'])}
        >
          <Form.Item name="clusterMode" label={t('deployment.ClusterMode')}>
            <BAISelect
              options={(['SINGLE_NODE', 'MULTI_NODE'] as const).map(
                (value) => ({ value, label: clusterModeLabel[value] }),
              )}
            />
          </Form.Item>
          <Form.Item
            name="clusterSize"
            label={t('deployment.ClusterSize')}
            rules={[{ required: true }]}
          >
            <BAINumberInput min={1} isIntegerOnly width="100%" />
          </Form.Item>
        </OverrideRow>
        <OverrideRow
          label={t('deployment.Environ')}
          presetText={presetEnvNames
            .map((name) => `${name}=${environ[name]}`)
            .join(', ')}
          {...rowProps('environ', ['environ', 'addedEnviron'])}
        >
          {presetEnvNames.map((name) => (
            <Form.Item key={name} name={['environ', name]} label={name}>
              <BAITextInput />
            </Form.Item>
          ))}
          <EnvVarFormList
            name="addedEnviron"
            optionalEnvVars={commonEnvVars}
            formItemProps={{
              validateTrigger: ['onChange', 'onBlur'],
              rules: [
                {
                  validator: async (_rule: unknown, value: string) => {
                    if (value && value in environ) {
                      throw new Error(t('deployment.PresetVariableNameTaken'));
                    }
                  },
                },
              ],
            }}
          />
        </OverrideRow>
        {hasRuntimeParams ? (
          <OverrideRow
            label={t('modelService.RuntimeParamTitle')}
            presetText={[
              ...base.presetValues.flatMap(
                ({ runtimeVariantPresetId, value }) => {
                  const param = params.find(
                    (p) => p.entityId === runtimeVariantPresetId,
                  );
                  return param ? [`${param.key} ${value}`] : [];
                },
              ),
              ...(extraArgsName
                ? parseStoredExtraArgs(environ[extraArgsName] ?? '').map(
                    (arg) => `${arg.name} ${arg.value}`.trim(),
                  )
                : []),
            ].join(', ')}
            {...rowProps('runtimeParams', [
              'runtimeParams',
              'runtimeCustomParams',
            ])}
          >
            <Suspense fallback={<BAISkeleton />}>
              <RuntimeParameterFormSection
                runtimeVariant={variantName}
                initialPresetValues={base.presetValues.map((p) => ({
                  presetId: p.runtimeVariantPresetId,
                  value: p.value,
                }))}
                initialCustomArgs={
                  extraArgsName ? environ[extraArgsName] : undefined
                }
                keepsInitialValues
                onTouchedKeysChange={setTouchedKeys}
                onCustomRowsChange={setCustomRows}
              />
            </Suspense>
          </OverrideRow>
        ) : null}
        <OverrideRow
          label={t('modelService.StartCommand')}
          presetText={base.startCommand}
          {...rowProps('startCommand', ['startCommand'])}
        >
          <Form.Item
            name="startCommand"
            rules={[
              {
                required: !!base.startCommand,
                whitespace: true,
                message: t('general.ValueRequired', {
                  name: t('modelService.StartCommand'),
                }),
              },
            ]}
          >
            <BAITextArea aria-label={t('modelService.StartCommand')} rows={3} />
          </Form.Item>
        </OverrideRow>
      </BAIFlex>
    </Form>
  );
};

export default PresetValueFields;
