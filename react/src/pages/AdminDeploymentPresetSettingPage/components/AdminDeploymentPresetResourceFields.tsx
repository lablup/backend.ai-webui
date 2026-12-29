/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceSlotTypeInfo } from '../../../components/AdminDeploymentPresetFormTypes';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form } from '../../../form-engine';
import { toResourceSlotQuantityInput } from '../../../helper/resourceSlotFormValues';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIDynamicUnitInputNumber,
  BAIFlex,
  BAINumberInput,
  type BAINumberInputProps,
  BAISelect,
  BAITextInput,
  isBytesResourceSlot,
  resourceSlotUnit,
} from 'backend.ai-ui';
import { CircleMinus } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

// ---------------------------------------------------------------------------
// InputNumberWithUnit — NumberInput with a trailing unit.
// Form.Item injects value/onChange into this component directly.
//
// PILOT-DECISION: the antd `Space.Compact` + `Space.Addon` composition is
// gone — Astryx `NumberInput` renders unit text natively via `units`, so the
// former `unit` prop maps straight onto it. antd's `precision` (decimal-place
// rounding) has no Astryx equivalent: `precision === 0` becomes
// `isIntegerOnly`; fractional precisions are dropped (the `step` increment
// still guides fractional entry).
// ---------------------------------------------------------------------------

export interface InputNumberWithUnitProps extends Omit<
  BAINumberInputProps,
  'units' | 'isIntegerOnly'
> {
  unit?: string;
  /** antd `InputNumber precision`. Only `0` (integer-only) survives. */
  precision?: number;
}

export const InputNumberWithUnit: React.FC<InputNumberWithUnitProps> = ({
  unit,
  precision,
  ...props
}) => {
  'use memo';
  return (
    <BAINumberInput
      width="100%"
      units={unit}
      isIntegerOnly={precision === 0}
      {...props}
    />
  );
};

// ---------------------------------------------------------------------------
// ResourceSlotRow — one row in the resourceSlots Form.List
// Selects slot type from a dropdown and renders quantity input dynamically.
// ---------------------------------------------------------------------------

export const ResourceSlotRow: React.FC<{
  listItemName: number;
  restField: object;
  resourceSlotTypes: ReadonlyArray<ResourceSlotTypeInfo>;
  slotFormats: Parameters<typeof isBytesResourceSlot>[1];
  onRemove: () => void;
}> = ({
  listItemName,
  restField,
  resourceSlotTypes,
  slotFormats,
  onRemove,
}) => {
  'use memo';
  const { t } = useTranslation();

  const selectedSlotName = Form.useWatch([
    'resourceSlots',
    listItemName,
    'resourceType',
  ]);
  const slotType = resourceSlotTypes.find(
    (s) => s.slotName === selectedSlotName,
  );

  const slotOptions = resourceSlotTypes
    .filter((s) => s.slotName !== 'cpu' && s.slotName !== 'mem')
    .map((s) => ({
      value: s.slotName,
      label: s.displayName,
    }));

  const isNumericType =
    slotType?.slotType === 'count' ||
    slotType?.slotType === 'unique-count' ||
    slotType?.slotType === 'bytes';
  const precision = slotType?.numberFormat?.roundLength ?? 0;
  // A byte count is entered in GiB.
  const isBytes =
    !!selectedSlotName && isBytesResourceSlot(selectedSlotName, slotFormats);

  const quantityLabel =
    slotType?.displayName ?? t('session.launcher.EnvironmentVariableValue');

  return (
    <BAIFlex direction="row" align="baseline" gap="xs">
      <BAIFormItem
        {...restField}
        name={[listItemName, 'resourceType']}
        style={{ marginBottom: 0, flex: 1 }}
        rules={[{ required: true, message: '' }]}
      >
        <BAISelect
          aria-label={t('adminDeploymentPreset.ResourceSlots')}
          options={slotOptions}
        />
      </BAIFormItem>
      <BAIFormItem
        {...restField}
        name={[listItemName, 'quantity']}
        style={{ marginBottom: 0, flex: 1 }}
        rules={[
          { required: true, message: '' },
          {
            // A value that is not a number is left out of the saved slots.
            validator: (_rule, value) =>
              !value ||
              toResourceSlotQuantityInput(selectedSlotName, value, slotFormats)
                ? Promise.resolve()
                : Promise.reject(
                    new Error(t('error.AllowsPositiveNumberOnly')),
                  ),
          },
        ]}
        getValueFromEvent={(v: number | null) => (v != null ? String(v) : '')}
        getValueProps={(v: string) => ({
          value: v !== '' && v != null ? Number(v) : undefined,
        })}
      >
        {isBytes ? (
          <InputNumberWithUnit
            aria-label={quantityLabel}
            min={0}
            step={1}
            unit={resourceSlotUnit(selectedSlotName, slotFormats)}
          />
        ) : isNumericType ? (
          <InputNumberWithUnit
            aria-label={quantityLabel}
            min={0}
            precision={precision}
            step={precision > 0 ? Math.pow(10, -precision) : 1}
            unit={slotType?.displayUnit || undefined}
          />
        ) : (
          <BAITextInput aria-label={quantityLabel} />
        )}
      </BAIFormItem>
      <CircleMinus onClick={onRemove} size="1em" />
    </BAIFlex>
  );
};

// ---------------------------------------------------------------------------
// FixedResourceSlotField — non-removable required resource slot (cpu / mem)
// ---------------------------------------------------------------------------

export const FixedResourceSlotField: React.FC<{
  slotName: 'cpu' | 'mem';
  resourceSlotTypes: ReadonlyArray<ResourceSlotTypeInfo>;
  required?: boolean;
}> = ({ slotName, resourceSlotTypes, required = true }) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const slotType = resourceSlotTypes.find((s) => s.slotName === slotName);
  const precision = slotType?.numberFormat?.roundLength ?? 0;

  return (
    <BAIFlex direction="row" align="baseline" gap="xs">
      <BAIFormItem style={{ marginBottom: 0, flex: 1 }}>
        {/* PILOT-DECISION: antd `Input readOnly` with a dashed border showed
            the fixed slot name as an uneditable input. Astryx TextInput has no
            readOnly mode, so `isDisabled` carries the "not editable" state;
            the dashed-border decoration is dropped (defaults-first). */}
        <BAITextInput
          aria-label={t('adminDeploymentPreset.ResourceSlots')}
          value={slotName.toUpperCase()}
          disabled
          width="100%"
        />
      </BAIFormItem>
      {slotName === 'mem' ? (
        <BAIFormItem
          name={slotName}
          style={{ marginBottom: 0, flex: 1 }}
          required={required}
          rules={[{ required, message: '' }]}
        >
          <BAIDynamicUnitInputNumber
            defaultUnit="g"
            style={{ width: '100%' }}
          />
        </BAIFormItem>
      ) : (
        <BAIFormItem
          name={slotName}
          style={{ marginBottom: 0, flex: 1 }}
          required={required}
          rules={[{ required, message: '' }]}
          getValueFromEvent={(v: number | null) => (v != null ? String(v) : '')}
          getValueProps={(v: string) => ({
            value: v !== '' && v != null ? Number(v) : undefined,
          })}
        >
          <InputNumberWithUnit
            aria-label={slotType?.displayName ?? slotName.toUpperCase()}
            min={0}
            precision={precision}
            step={precision > 0 ? Math.pow(10, -precision) : 1}
            unit={slotType?.displayUnit || undefined}
          />
        </BAIFormItem>
      )}
      {/* Spacer matching the CircleMinus delete icon in ResourceSlotRow */}
      <span
        style={{ visibility: 'hidden', fontSize: token('--font-size-base') }}
      >
        <CircleMinus size="1em" />
      </span>
    </BAIFlex>
  );
};
