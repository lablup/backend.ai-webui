/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../form-engine';
import {
  RuntimeParameterGroup,
  RuntimeVariantPresetDef,
  RuntimeVariantPresetValueEntry,
  useRuntimeParameterSchema,
} from '../hooks/useRuntimeParameterSchema';
import InputNumberWithSlider from './InputNumberWithSlider';
import './collapsible-section.css';
import { Banner } from '@lablup/ui-common/Banner';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tab, TabList } from '@lablup/ui-common/TabList';
import { useTheme } from '@lablup/ui-common/theme';
import { spacingVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  READ_UI_TYPE_TO_FORM_UI_TYPE,
  isValueTypeCompatibleWithUIType,
  BAICheckboxInput,
  BAINumberInput,
  BAISelect,
  BAIText,
  BAITextInput,
} from 'backend.ai-ui';
import { Search, Undo2 } from 'lucide-react';
import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  // The tab strip is a bare sibling of the Banner and the first field, so its
  // breathing room has to come from the strip itself. FR-3529.
  categoryTabs: {
    marginBlockStart: spacingVars['--spacing-4'],
    marginBlockEnd: spacingVars['--spacing-4'],
  },
});

/** Convert category slug to a display-friendly label. */
function formatCategoryLabel(category: string): string {
  // Convert snake_case to Title Case (e.g., 'model_loading' → 'Model Loading')
  return category
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Hyphens, underscores and spaces compare equal, so `max model len`,
// `max_model_len` and `--max-model-len` all find the same flag.
function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .trim();
}

function matchesSearch(
  param: RuntimeVariantPresetDef,
  normalizedKeyword: string,
): boolean {
  return [param.displayName, param.name, param.key, param.description].some(
    (text) => !!text && normalizeSearchText(text).includes(normalizedKeyword),
  );
}

/** Native value type stored in antd form state for a runtime parameter. */
export type RuntimeParameterFormValue = string | number | boolean | undefined;

/**
 * Runtime parameter values keyed by the preset key (e.g. '--dtype', 'HF_TOKEN').
 * Lives in the enclosing antd form under the `runtimeParams` namespace.
 */
export interface RuntimeParameterValues {
  [key: string]: RuntimeParameterFormValue;
}

/** antd form name path for the runtime parameter namespace. */
export const RUNTIME_PARAMS_NAMESPACE = 'runtimeParams';

/**
 * Convert the API's string-encoded value into the native type stored in
 * form state (numbers for INT/FLOAT, booleans for BOOL/FLAG).
 */
function toNativeValue(
  param: RuntimeVariantPresetDef,
  raw: string,
): RuntimeParameterFormValue {
  switch (param.valueType) {
    case 'INT': {
      const n = parseInt(raw, 10);
      return Number.isNaN(n) ? undefined : n;
    }
    case 'FLOAT': {
      const n = parseFloat(raw);
      return Number.isNaN(n) ? undefined : n;
    }
    case 'BOOL':
    case 'FLAG':
      return raw === 'true';
    default:
      return raw;
  }
}

interface RuntimeParameterFormSectionProps {
  runtimeVariant: string;
  /** Called when the set of touched parameter keys changes */
  onTouchedKeysChange?: (touchedKeys: Set<string>) => void;
  /** Called when preset groups are loaded from the API */
  onGroupsLoaded?: (groups: RuntimeParameterGroup[] | null) => void;
  /**
   * Existing preset values for edit mode, keyed by preset id
   * (`{ presetId, value }`). Replaces the former EXTRA_ARGS / env-var
   * reverse-mapping: preset values are now their own query field
   * (`runtimeVariantPresetValues`), so controls hydrate directly from these
   * entries instead of being parsed out of environment variables.
   */
  initialPresetValues?: ReadonlyArray<RuntimeVariantPresetValueEntry>;
}

/**
 * Dynamic form section for runtime parameters.
 * Renders slider/input/select/checkbox controls based on API-provided preset
 * schema. Values are registered as fields of the **enclosing antd form** under
 * the `runtimeParams` namespace, so required presets participate in normal
 * form validation (`validateFields` / `onFinish`).
 */
const RuntimeParameterFormSection: React.FC<
  RuntimeParameterFormSectionProps
> = ({
  runtimeVariant,
  onTouchedKeysChange,
  onGroupsLoaded,
  initialPresetValues,
}) => {
  'use memo';
  const { t } = useTranslation();
  const form = Form.useFormInstance();
  const groups = useRuntimeParameterSchema(runtimeVariant);

  // Notify parent when groups change (for serialization at submit time)
  // Cleanup on unmount to prevent parent from using stale groups
  const onGroupsChanged = useEffectEvent(() => {
    onGroupsLoaded?.(groups);
  });
  const onGroupsCleanup = useEffectEvent(() => {
    onGroupsLoaded?.(null);
  });

  useEffect(() => {
    onGroupsChanged();
    return () => {
      onGroupsCleanup();
    };
  }, [groups]);

  // Track which parameter keys the user has explicitly interacted with.
  // In edit mode, keys hydrated from existing preset values are pre-marked.
  const [touchedKeys, setTouchedKeys] = useState<Set<string>>(new Set());

  const [activeTab, setActiveTab] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState('');
  // The row the user last focused while searching; clearing the search opens
  // its tab and scrolls back to it.
  const [lastFocusedKey, setLastFocusedKey] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());

  // Initialize form values. Defaults are deliberately NOT seeded — they are
  // surfaced as control placeholders instead, so untouched fields stay empty
  // (the runtime applies its own defaults) and required presets fail
  // validation until the user supplies an explicit value. In edit mode,
  // values hydrated from existing preset values (keyed by preset id) are
  // seeded.
  const initializeValues = useEffectEvent(() => {
    if (!groups) return;

    if (initialPresetValues && initialPresetValues.length > 0) {
      // Map preset UUID → preset definition so queried `{ presetId, value }`
      // entries can hydrate the controls.
      const idToParam = new Map<string, RuntimeVariantPresetDef>();
      for (const group of groups) {
        for (const param of group.params) {
          idToParam.set(param.entityId, param);
        }
      }

      const nativeMapped: RuntimeParameterValues = {};
      for (const { presetId, value } of initialPresetValues) {
        const param = idToParam.get(presetId);
        if (param) nativeMapped[param.key] = toNativeValue(param, value);
      }

      // Replace the whole namespace so values from a previously selected
      // variant don't leak into this one.
      form.setFieldValue(RUNTIME_PARAMS_NAMESPACE, nativeMapped);
      // Pre-mark keys hydrated from existing preset values as touched.
      const initialTouched = new Set(Object.keys(nativeMapped));
      setTouchedKeys(initialTouched);
      onTouchedKeysChange?.(initialTouched);
    } else {
      form.setFieldValue(RUNTIME_PARAMS_NAMESPACE, {});
      setTouchedKeys(new Set());
      onTouchedKeysChange?.(new Set());
    }
  });

  // Initialize only when runtimeVariant or groups change — NOT when
  // initialPresetValues changes (e.g., due to Relay store updates after a
  // mutation). The initial* prop is read inside initializeValues via
  // useEffectEvent, so it always reflects the latest closure.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- form hydration must run post-mount
    initializeValues();
  }, [runtimeVariant, groups]);

  const markTouched = (key: string) => {
    setTouchedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      // Notify parent outside updater to keep it pure
      queueMicrotask(() => onTouchedKeysChange?.(next));
      return next;
    });
  };

  const handleReset = () => {
    if (!groups) return;
    // Empty form = every parameter falls back to the runtime's own default
    // (untouched/empty keys are excluded from serialization).
    form.setFieldValue(RUNTIME_PARAMS_NAMESPACE, {});
    setTouchedKeys(new Set());
    onTouchedKeysChange?.(new Set());
  };

  if (!groups) return null;

  // Build tab list from available categories (dynamically from API)
  const availableCategories = groups.map((g) => g.category);
  const tabList = availableCategories.map((cat) => ({
    key: cat,
    label: formatCategoryLabel(cat),
  }));

  // Fall back to first available tab if current tab doesn't exist for this variant
  const effectiveActiveTab = availableCategories.includes(activeTab)
    ? activeTab
    : (availableCategories[0] ?? '');

  const normalizedKeyword = normalizeSearchText(searchKeyword);
  const isSearching = normalizedKeyword.length > 0;
  const matchingKeys = new Set(
    isSearching
      ? groups.flatMap((group) =>
          group.params
            .filter((param) => matchesSearch(param, normalizedKeyword))
            .map((param) => param.key),
        )
      : [],
  );
  // Touched rows stay visible during a search, and so do required ones: a
  // hidden required row would fail validation where nobody can see it.
  const isParamVisible = (param: RuntimeVariantPresetDef) =>
    !isSearching ||
    matchingKeys.has(param.key) ||
    touchedKeys.has(param.key) ||
    param.required;

  const clearSearch = () => {
    setSearchKeyword('');
    const focusedKey = lastFocusedKey;
    setLastFocusedKey(null);
    const focusedGroup = focusedKey
      ? groups.find((group) =>
          group.params.some((param) => param.key === focusedKey),
        )
      : undefined;
    if (!focusedGroup || !focusedKey) return;
    setActiveTab(focusedGroup.category);
    requestAnimationFrame(() => {
      rowRefs.current.get(focusedKey)?.scrollIntoView({ block: 'nearest' });
    });
  };

  const handleSearchChange = (nextValue: string) => {
    if (!normalizeSearchText(nextValue) && isSearching) {
      clearSearch();
      return;
    }
    // A new search starts without a remembered row.
    if (!isSearching) setLastFocusedKey(null);
    setSearchKeyword(nextValue);
  };

  const renderGroup = (group: RuntimeParameterGroup) => (
    <ParameterGroupContent
      group={group}
      touchedKeys={touchedKeys}
      onParamTouch={markTouched}
      isParamVisible={isParamVisible}
      onParamFocus={isSearching ? setLastFocusedKey : undefined}
      registerRow={(key, element) => {
        if (element) rowRefs.current.set(key, element);
        else rowRefs.current.delete(key);
      }}
    />
  );

  return (
    // MAPPING 4: antd `Collapse items=[...]` -> `Collapsible`; the panel
    // header becomes `trigger` and `defaultActiveKey` becomes `defaultIsOpen`.
    // `size="small"` is dropped -- Collapsible has no density axis (MAPPING 4
    // lists `ghost`/`bordered`/`size` as collapsing to `density`, which this
    // build does not expose).
    <Collapsible
      className="bai-collapsible-section"
      defaultIsOpen
      trigger={
        <BAIFlex justify="between" align="center" style={{ flex: 1 }}>
          <span>{t('modelService.RuntimeParamTitle')}</span>
          {/* MAPPING 3.3: an icon-only button whose accessible name was an
              ad-hoc `aria-label` is an `IconButton`, which requires `label`
              and renders the tooltip itself -- so the Tooltip wrapper goes.
              The `type="link"` styling collapses to `variant="ghost"`. */}
          <IconButton
            variant="ghost"
            size="sm"
            icon={<Undo2 size="1em" />}
            label={t('button.Reset')}
            tooltip={t('button.Reset')}
            onClick={(e) => {
              e.stopPropagation();
              handleReset();
            }}
            isDisabled={touchedKeys.size === 0}
          />
        </BAIFlex>
      }
    >
      {/* `type` -> `status`; `showIcon` dropped (Banner always shows it). */}
      <Banner
        role="alert"
        status="warning"
        title={t('modelService.RuntimeParamUnchangedHint')}
      />
      <BAITextInput
        type="search"
        aria-label={t('modelService.RuntimeParamSearchPlaceholder')}
        placeholder={t('modelService.RuntimeParamSearchPlaceholder')}
        startIcon={Search}
        hasClear
        width="100%"
        containerStyle={{ marginTop: 'var(--spacing-4)' }}
        value={searchKeyword}
        onChange={handleSearchChange}
        onKeyDown={(e) => {
          // Enter must not submit the form, and Escape clears the search
          // instead of closing the enclosing modal.
          if (e.key === 'Enter') e.preventDefault();
          if (e.key === 'Escape' && isSearching && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.stopPropagation();
            clearSearch();
          }
        }}
      />
      {/* Every group stays mounted, hidden with `display:none`, so required
          rules of unseen tabs stay registered. A search hides the tab strip and
          shows every category at once. */}
      {!isSearching && (
        <TabList
          size="sm"
          hasDivider
          xstyle={styles.categoryTabs}
          value={effectiveActiveTab}
          onChange={(key) => setActiveTab(key)}
        >
          {tabList.map((tab) => (
            <Tab key={tab.key} value={tab.key} label={tab.label} />
          ))}
        </TabList>
      )}
      {tabList.map((tab) => {
        const group = groups.find((g) => g.category === tab.key);
        if (!group) return null;
        const isShown = isSearching
          ? group.params.some(isParamVisible)
          : effectiveActiveTab === tab.key;
        return (
          <BAIFlex
            key={tab.key}
            direction="column"
            align="stretch"
            gap="xs"
            style={{
              display: isShown ? 'flex' : 'none',
              marginTop: isSearching ? 'var(--spacing-4)' : undefined,
            }}
          >
            {isSearching && <BAIText strong>{tab.label}</BAIText>}
            {renderGroup(group)}
          </BAIFlex>
        );
      })}
      {isSearching && matchingKeys.size === 0 && (
        <BAIText
          type="secondary"
          style={{ display: 'block', marginTop: 'var(--spacing-4)' }}
        >
          {t('modelService.RuntimeParamNoMatch')}
        </BAIText>
      )}
    </Collapsible>
  );
};

interface ParameterGroupContentProps {
  group: RuntimeParameterGroup;
  touchedKeys: Set<string>;
  onParamTouch: (key: string) => void;
  isParamVisible: (param: RuntimeVariantPresetDef) => boolean;
  onParamFocus?: (key: string) => void;
  registerRow: (key: string, element: HTMLDivElement | null) => void;
}

const ParameterGroupContent: React.FC<ParameterGroupContentProps> = ({
  group,
  touchedKeys,
  onParamTouch,
  isParamVisible,
  onParamFocus,
  registerRow,
}) => {
  'use memo';
  return (
    <BAIFlex direction="column" gap="xxs" align="stretch">
      {group.params.map((param) => (
        // Hidden rows stay mounted so their form rules stay registered.
        <BAIFlex
          key={param.key}
          ref={(element) => registerRow(param.key, element)}
          direction="column"
          align="stretch"
          style={{ display: isParamVisible(param) ? 'flex' : 'none' }}
          onFocusCapture={() => onParamFocus?.(param.key)}
        >
          <ParameterControl
            param={param}
            touched={touchedKeys.has(param.key)}
            onTouch={() => onParamTouch(param.key)}
          />
        </BAIFlex>
      ))}
    </BAIFlex>
  );
};

interface ParameterControlProps {
  param: RuntimeVariantPresetDef;
  touched: boolean;
  onTouch: () => void;
}

const ParameterControl: React.FC<ParameterControlProps> = ({
  param,
  touched,
  onTouch,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();

  const label = param.displayName ?? param.name;
  const tooltip = param.description ?? undefined;
  const formItemStyle = {
    marginBottom: token('--spacing-2'),
  };
  const controlOpacity = touched ? undefined : 0.45;
  const controlTransition = 'opacity 0.2s';

  // Defaults are shown as placeholders (not seeded into form state), so a
  // required preset always demands an explicit user value before submit.
  const isRequired = param.required;
  const requiredRules = isRequired
    ? [{ required: true, message: t('general.ValueRequired', { name: label }) }]
    : undefined;
  const defaultPlaceholder = param.defaultValue ?? undefined;

  // The "user has touched this field" hook, on the `Form.Item` itself so it
  // works the same for every control type.
  const touchOnChange = <T,>(value: T): T => {
    onTouch();
    return value;
  };

  const uiType = param.uiType;

  // A control that cannot represent the stored value type degrades to the text
  // input. `toNativeValue` hydrates STR as a string and BOOL/FLAG as a boolean,
  // so a number control renders an empty box over a parameter that has a value,
  // and a checkbox reads that same string as truthy and renders CHECKED — which
  // does not look broken, it looks like a deliberate setting. Showing the raw
  // value beats showing a confident lie.
  //
  // No warning here on purpose: whoever fills this form cannot fix a
  // mis-authored preset. The admin modal reports the mismatch (FR-3689).
  // An unrecognised control maps to `undefined`, which constrains nothing.
  const effectiveUIType =
    uiType &&
    !isValueTypeCompatibleWithUIType(
      READ_UI_TYPE_TO_FORM_UI_TYPE[uiType],
      param.valueType,
    )
      ? 'text_input'
      : uiType;

  switch (effectiveUIType) {
    case 'slider': {
      const min = param.slider?.min ?? 0;
      const max = param.slider?.max ?? 100;
      const step = param.slider?.step ?? 1;
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          label={label}
          tooltip={tooltip}
          style={formItemStyle}
          required={isRequired}
          rules={requiredRules}
          getValueFromEvent={touchOnChange}
        >
          <InputNumberWithSlider
            min={min}
            max={max}
            step={step}
            allowClear={!isRequired}
            onChange={onTouch}
            inputContainerMinWidth={190}
            inputNumberProps={{ placeholder: defaultPlaceholder }}
            style={{ opacity: controlOpacity, transition: controlTransition }}
            sliderProps={{
              marks: {
                [min]: min,
                [max]: max,
              },
            }}
          />
        </Form.Item>
      );
    }

    case 'number_input': {
      const min = param.number?.min ?? undefined;
      const max = param.number?.max ?? undefined;
      const isInt = param.valueType === 'INT';
      // Surface out-of-range values as a validation error instead of
      // clamping/blocking input via the number input's `min`/`max` props — the
      // user can see and correct what they typed rather than have the
      // control silently refuse it. The message comes from the form engine's
      // global `validateMessages` template, already localized.
      // Only attach it when there is a bound to enforce. The numeric check is
      // redundant with the degrade above and kept deliberately: it keeps
      // "never reject a value the user never touched" true here, rather than
      // resting on a matrix in another package.
      const isNumericValueType = isInt || param.valueType === 'FLOAT';
      const rangeRules =
        isNumericValueType && (min !== undefined || max !== undefined)
          ? [{ type: 'number' as const, min, max }]
          : [];
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          label={label}
          tooltip={tooltip}
          style={formItemStyle}
          required={isRequired}
          rules={[...(requiredRules ?? []), ...rangeRules]}
          getValueFromEvent={touchOnChange}
        >
          {/* `min`/`max` are deliberately NOT passed: `NumberInput` clamps,
              and `rangeRules` give validation feedback instead. */}
          <BAINumberInput
            width="100%"
            aria-label={label}
            step={isInt ? 1 : 0.1}
            isIntegerOnly={isInt}
            placeholder={defaultPlaceholder}
          />
        </Form.Item>
      );
    }

    case 'select':
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          label={label}
          tooltip={tooltip}
          style={formItemStyle}
          required={isRequired}
          rules={requiredRules}
          getValueFromEvent={touchOnChange}
        >
          <BAISelect
            showSearch={false}
            aria-label={label}
            allowClear
            placeholder={
              param.choices?.items.find(
                (opt) => opt.value === param.defaultValue,
              )?.label ?? defaultPlaceholder
            }
            options={(param.choices?.items ?? []).map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
          />
        </Form.Item>
      );

    case 'checkbox':
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          valuePropName="checked"
          label={label}
          tooltip={tooltip}
          style={formItemStyle}
          required={isRequired}
          rules={requiredRules}
          getValueFromEvent={touchOnChange}
        >
          <BAICheckboxInput>{t('general.Enable')}</BAICheckboxInput>
        </Form.Item>
      );

    case 'text_input':
    default:
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          label={label}
          tooltip={tooltip}
          style={formItemStyle}
          required={isRequired}
          rules={requiredRules}
          getValueFromEvent={touchOnChange}
        >
          <BAITextInput
            aria-label={label}
            placeholder={
              defaultPlaceholder ?? param.text?.placeholder ?? undefined
            }
          />
        </Form.Item>
      );
  }
};

export default RuntimeParameterFormSection;
