/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../components/collapsible-section.css';
import { Form } from '../../../form-engine';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import {
  type RuntimeArg,
  type RuntimeParamValueIssue,
  checkRuntimeParamValue,
  type ArgSyntaxIssue,
  checkArgSyntax,
  formatExtraArgs,
  getExtraArgsEnvName,
  getRuntimeParamDocUrl,
  isBlockingArgSyntaxIssue,
  isQuotedEnvValue,
  isSingleLiteralValue,
  parseRuntimeArgs,
  parseStoredExtraArgs,
  stripOuterQuotes,
} from '../helper/runtimeParameterArgs';
import {
  PresetUIType,
  RuntimeParameterGroup,
  RuntimeVariantPresetDef,
  RuntimeVariantPresetValueEntry,
  useRuntimeParameterSchema,
} from '../hooks/useRuntimeParameterSchema';
import RuntimeParameterAddInput, {
  type RuntimeParamBatchPreviewEntry,
} from './RuntimeParameterAddInput';
import './RuntimeParameterFormSection.css';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Link } from '@lablup/ui-common/Link';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  colorVars,
  radiusVars,
  spacingVars,
} from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  READ_UI_TYPE_TO_FORM_UI_TYPE,
  isValueTypeCompatibleWithUIType,
  BAICheckboxInput,
  BAINumberInput,
  BAISelect,
  BAISlider,
  BAIText,
  BAITextInput,
} from 'backend.ai-ui';
import {
  ExternalLink,
  SlidersHorizontal,
  TextCursorInput,
  Undo2,
  X,
} from 'lucide-react';
import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  // Wraps to a stacked layout when the form is too narrow for two columns.
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacingVars['--spacing-4'],
    rowGap: spacingVars['--spacing-2'],
    padding: spacingVars['--spacing-3'],
    marginBottom: spacingVars['--spacing-2'],
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colorVars['--color-border'],
    borderRadius: radiusVars['--radius-element'],
  },
  rowInfo: {
    flex: '1 1 240px',
    minWidth: 0,
  },
  rowControl: {
    flex: '1 1 300px',
    minWidth: 0,
  },
  result: {
    marginTop: spacingVars['--spacing-3'],
  },
});

/** Native value type stored in form state for a runtime parameter. */
type RuntimeParameterFormValue = string | number | boolean | undefined;

/**
 * Runtime parameter values keyed by the preset key (e.g. '--dtype', 'HF_TOKEN').
 * Lives in the enclosing form under the `runtimeParams` namespace. A parameter
 * in raw mode holds its value as a string whatever its value type.
 */
export interface RuntimeParameterValues {
  [key: string]: RuntimeParameterFormValue;
}

/** Form name path for the runtime parameter namespace. */
export const RUNTIME_PARAMS_NAMESPACE = 'runtimeParams';

/** Form name path for custom argument values, keyed by row id. */
export const RUNTIME_CUSTOM_PARAMS_NAMESPACE = 'runtimeCustomParams';

/** Form field holding the add input's text; never sent. */
export const RUNTIME_PARAM_INPUT_FIELD = 'runtimeParamInput';

/** A custom argument row; its value is `runtimeCustomParams[id]`. */
export interface RuntimeCustomParamRow {
  id: string;
  name: string;
}

export type RuntimeCustomParamValues = Record<string, string | undefined>;

type Row =
  { type: 'param'; key: string } | { type: 'custom'; id: string; name: string };

const isBooleanParam = (param: RuntimeVariantPresetDef) =>
  param.valueType === 'BOOL' || param.valueType === 'FLAG';

/**
 * The control a parameter is drawn with. A control that cannot represent the
 * stored value type degrades to the text input; the admin modal reports the
 * mismatch (FR-3689), since whoever fills this form cannot fix the preset.
 */
const getEffectiveUIType = (param: RuntimeVariantPresetDef): PresetUIType => {
  const uiType = param.uiType;
  if (!uiType) return 'text_input';
  return isValueTypeCompatibleWithUIType(
    READ_UI_TYPE_TO_FORM_UI_TYPE[uiType],
    param.valueType,
  )
    ? uiType
    : 'text_input';
};

/**
 * A slider always shows a thumb, so a slider row never sits without a value:
 * it starts at the server's default, or at the minimum when there is none.
 */
const sliderSeed = (param: RuntimeVariantPresetDef): string => {
  const min = param.slider?.min ?? 0;
  const max = param.slider?.max ?? 100;
  const fallback = Number(param.defaultValue);
  return param.defaultValue !== null &&
    Number.isFinite(fallback) &&
    fallback >= min &&
    fallback <= max
    ? String(fallback)
    : String(min);
};

const valueToText = (value: unknown): string =>
  value === undefined || value === null ? '' : String(value);

/**
 * The value a parameter's text stands for, which the server's definition is
 * checked against: an argument's outer quotes only group it (#12022).
 */
const plainValueOf = (param: RuntimeVariantPresetDef, text: string): string =>
  param.presetTarget === 'ARGS' ? stripOuterQuotes(text) : text;

/**
 * A stored argument value as row text that gives the same value back on
 * submit: one that is itself quoted gets a pair of quotes around it. One that
 * holds both quote characters cannot be wrapped and stays as stored; the
 * submit sends an unchanged value as stored.
 */
const storedPresetText = (
  param: RuntimeVariantPresetDef,
  value: string,
): string => {
  if (param.presetTarget !== 'ARGS' || stripOuterQuotes(value) === value) {
    return value;
  }
  const wrapped = value.includes("'") ? `"${value}"` : `'${value}'`;
  return stripOuterQuotes(wrapped) === value ? wrapped : value;
};

/** Whether the parameter's control can show this value without altering it. */
const isRepresentable = (
  param: RuntimeVariantPresetDef,
  uiType: PresetUIType,
  text: string,
): boolean => {
  const issue = checkRuntimeParamValue(param, plainValueOf(param, text));
  if (!issue) return true;
  if (issue.kind === 'outOfRange') return uiType !== 'slider';
  if (issue.kind === 'notAnOption') return uiType !== 'select';
  return uiType === 'text_input';
};

/**
 * The form value for a typed text: the control's native type when the control
 * can show it, otherwise the text as typed with the row switched to raw mode.
 */
const toFormValue = (
  param: RuntimeVariantPresetDef,
  text: string,
): { value: RuntimeParameterFormValue; raw: boolean } => {
  if (text === '') return { value: undefined, raw: false };
  const uiType = getEffectiveUIType(param);
  if (!isRepresentable(param, uiType, text)) return { value: text, raw: true };
  if (uiType === 'text_input') return { value: text, raw: false };
  const plain = plainValueOf(param, text);
  switch (param.valueType) {
    case 'INT':
    case 'FLOAT':
      return { value: Number(plain), raw: false };
    case 'BOOL':
    case 'FLAG':
      return { value: plain === 'true' || plain === '1', raw: false };
    default:
      return { value: plain, raw: false };
  }
};

/** The message for an argument value the agent cannot read as meant. */
const useArgSyntaxMessage = () => {
  const { t } = useTranslation();
  return (issue: ArgSyntaxIssue): string => {
    switch (issue) {
      case 'unclosedQuote':
        return t('modelService.RuntimeParamUnbalancedQuotes');
      case 'trailingBackslash':
        return t('modelService.RuntimeParamTrailingBackslash');
      case 'unquotedJson':
        return t('modelService.RuntimeParamWarnUnquotedJson');
    }
  };
};

/**
 * Rules for an argument value: an error the agent cannot split blocks the
 * submit, JSON without quotes is a warning.
 */
const useArgSyntaxRules = () => {
  const syntaxMessage = useArgSyntaxMessage();
  const issueOf = (current: unknown) => checkArgSyntax(valueToText(current));
  return [
    {
      validator: async (_rule: unknown, current: unknown) => {
        const issue = issueOf(current);
        if (issue && isBlockingArgSyntaxIssue(issue)) {
          throw new Error(syntaxMessage(issue));
        }
      },
    },
    {
      warningOnly: true,
      validator: async (_rule: unknown, current: unknown) => {
        const issue = issueOf(current);
        if (issue && !isBlockingArgSyntaxIssue(issue)) {
          throw new Error(syntaxMessage(issue));
        }
      },
    },
  ];
};

const useIssueMessage = () => {
  const { t } = useTranslation();
  return (issue: RuntimeParamValueIssue): string => {
    switch (issue.kind) {
      case 'notAnOption':
        return t('modelService.RuntimeParamWarnNotAnOption', {
          options: issue.options.join(', '),
        });
      case 'notANumber':
        return t('modelService.RuntimeParamWarnNotANumber');
      case 'notAnInteger':
        return t('modelService.RuntimeParamWarnNotAnInteger');
      case 'notABoolean':
        return t('modelService.RuntimeParamWarnNotABoolean');
      case 'outOfRange': {
        const range =
          issue.min !== null && issue.max !== null
            ? `${issue.min} – ${issue.max}`
            : issue.min !== null
              ? `≥ ${issue.min}`
              : `≤ ${issue.max}`;
        return t('modelService.RuntimeParamWarnOutOfRange', { range });
      }
    }
  };
};

interface RuntimeParameterFormSectionProps {
  runtimeVariant: string;
  /** Called with the keys of the defined parameters added to this revision. */
  onTouchedKeysChange?: (touchedKeys: Set<string>) => void;
  /** Called when preset groups are loaded from the API */
  onGroupsLoaded?: (groups: RuntimeParameterGroup[] | null) => void;
  /** Called with the custom argument rows, in display order. */
  onCustomRowsChange?: (rows: RuntimeCustomParamRow[]) => void;
  /** Called when the user adds, removes or resets rows: those writes skip the form's `onValuesChange`. */
  onEdit?: () => void;
  /** Existing preset values for edit mode, keyed by preset id. */
  initialPresetValues?: ReadonlyArray<RuntimeVariantPresetValueEntry>;
  /** Existing extra-args env var content for edit mode. */
  initialCustomArgs?: string;
}

/**
 * Runtime parameters of a revision, added one at a time. Defined parameters
 * are fields under `runtimeParams`; custom arguments (runtimes with an
 * extra-args env var only) are fields under `runtimeCustomParams`.
 */
const RuntimeParameterFormSection: React.FC<
  RuntimeParameterFormSectionProps
> = ({
  runtimeVariant,
  onTouchedKeysChange,
  onGroupsLoaded,
  onCustomRowsChange,
  onEdit,
  initialPresetValues,
  initialCustomArgs,
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const form = Form.useFormInstance();
  const groups = useRuntimeParameterSchema(runtimeVariant);
  const issueMessage = useIssueMessage();
  const syntaxMessage = useArgSyntaxMessage();
  const allowCustom = getExtraArgsEnvName(runtimeVariant) !== undefined;

  const params = (groups ?? []).flatMap((group) => group.params);
  const paramByKey = new Map(params.map((param) => [param.key, param]));

  const [rows, setRows] = useState<Row[]>([]);
  const [rawKeys, setRawKeys] = useState<Set<string>>(new Set());
  const [lastResult, setLastResult] = useState<{
    added: number;
    updated: number;
  } | null>(null);
  const customIdRef = useRef(0);
  const nextCustomId = () => `c${customIdRef.current++}`;
  // Fields set programmatically skip their rules; validate them once mounted.
  const pendingValidationRef = useRef<Array<[string, string]>>([]);
  const [validationTick, setValidationTick] = useState(0);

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

  const notifyRows = useEffectEvent(() => {
    onTouchedKeysChange?.(
      new Set(rows.flatMap((row) => (row.type === 'param' ? [row.key] : []))),
    );
    onCustomRowsChange?.(
      rows.flatMap((row) =>
        row.type === 'custom' ? [{ id: row.id, name: row.name }] : [],
      ),
    );
  });
  useEffect(() => {
    notifyRows();
  }, [rows]);

  // An unmounted section has no rows; a parent that reads them later (a
  // debounced URL sync) must not see the last ones.
  const clearRows = useEffectEvent(() => {
    onTouchedKeysChange?.(new Set());
    onCustomRowsChange?.([]);
  });
  useEffect(() => () => clearRows(), []);

  useEffect(() => {
    const names = pendingValidationRef.current;
    pendingValidationRef.current = [];
    if (names.length > 0) form.validateFields(names).catch(() => {});
  }, [form, validationTick]);

  const requiredRows = (): Row[] =>
    params
      .filter((param) => param.required)
      .map((param) => ({ type: 'param', key: param.key }));

  // Defaults are not seeded: a parameter that is not added falls back to the
  // runtime's own default, and a required one starts empty so validation asks
  // for an explicit value.
  const initializeValues = useEffectEvent(() => {
    const nextRows = requiredRows();
    const values: RuntimeParameterValues = {};
    const nextRaw = new Set<string>();
    const idToParam = new Map(params.map((param) => [param.entityId, param]));
    const storedKeys = new Set<string>();
    for (const { presetId, value } of initialPresetValues ?? []) {
      const param = idToParam.get(presetId);
      if (!param) continue;
      const converted = toFormValue(param, storedPresetText(param, value));
      values[param.key] = converted.value;
      storedKeys.add(param.key);
      if (converted.raw) nextRaw.add(param.key);
      if (!nextRows.some((r) => r.type === 'param' && r.key === param.key)) {
        nextRows.push({ type: 'param', key: param.key });
      }
    }
    for (const param of params) {
      if (
        param.required &&
        values[param.key] === undefined &&
        getEffectiveUIType(param) === 'slider'
      ) {
        values[param.key] = Number(sliderSeed(param));
      }
    }
    const customValues: RuntimeCustomParamValues = {};
    if (allowCustom && initialCustomArgs) {
      for (const arg of parseStoredExtraArgs(initialCustomArgs)) {
        // A defined flag written into the variable by hand becomes its
        // defined row, so adding it again cannot send the flag twice.
        // A value that needs the shell split stays a custom row: a defined
        // row would send it as one value, quotes and backslashes included.
        // A required parameter always has its row, so the value goes there.
        const defined = paramByKey.get(arg.name);
        const param =
          defined && (defined.required || isSingleLiteralValue(arg.value))
            ? defined
            : undefined;
        const text = param ? arg.value : '';
        if (
          param &&
          (text !== '' || isBooleanParam(param)) &&
          !storedKeys.has(param.key)
        ) {
          const converted = toFormValue(param, text === '' ? 'true' : text);
          values[param.key] = converted.value;
          storedKeys.add(param.key);
          if (converted.raw) nextRaw.add(param.key);
          if (
            !nextRows.some((r) => r.type === 'param' && r.key === param.key)
          ) {
            nextRows.push({ type: 'param', key: param.key });
          }
          continue;
        }
        const id = nextCustomId();
        customValues[id] = arg.value;
        nextRows.push({ type: 'custom', id, name: arg.name });
      }
    }
    // Replace both namespaces so values of a previous variant do not leak.
    form.setFields([
      { name: RUNTIME_PARAM_INPUT_FIELD, value: '', errors: [] },
    ]);
    form.setFieldValue(RUNTIME_PARAMS_NAMESPACE, values);
    form.setFieldValue(RUNTIME_CUSTOM_PARAMS_NAMESPACE, customValues);
    setRows(nextRows);
    setRawKeys(nextRaw);
    setLastResult(null);
  });

  // Not keyed on the `initial*` props: a Relay store update after a mutation
  // must not wipe what the user typed.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- form hydration must run post-mount
    initializeValues();
  }, [runtimeVariant, groups]);

  const scheduleValidation = (names: Array<[string, string]>) => {
    pendingValidationRef.current.push(...names);
    setValidationTick((tick) => tick + 1);
  };

  const clearPendingInput = () => {
    form.setFields([
      { name: RUNTIME_PARAM_INPUT_FIELD, value: '', errors: [] },
    ]);
  };

  // A defined flag goes to its own row unless a custom row already holds it,
  // or its value needs the agent's shell split, which only a custom row gets.
  const definedParamFor = (
    arg: RuntimeArg,
    current: ReadonlyArray<Row>,
  ): RuntimeVariantPresetDef | undefined => {
    const param = paramByKey.get(arg.name);
    if (
      !param ||
      current.some((row) => row.type === 'custom' && row.name === arg.name)
    ) {
      return undefined;
    }
    const needsShellSplit =
      param.presetTarget === 'ARGS' && !isSingleLiteralValue(arg.value);
    return needsShellSplit && allowCustom && !param.required
      ? undefined
      : param;
  };

  const applyArgs = (args: ReadonlyArray<RuntimeArg>) => {
    const nextRows = [...rows];
    const nextRaw = new Set(rawKeys);
    const toValidate: Array<[string, string]> = [];
    let added = 0;
    let updated = 0;

    for (const arg of args) {
      const param = definedParamFor(arg, nextRows);
      if (param) {
        const namePath: [string, string] = [
          RUNTIME_PARAMS_NAMESPACE,
          param.key,
        ];
        const typed = arg.value.trim();
        const exists = nextRows.some(
          (row) => row.type === 'param' && row.key === param.key,
        );
        // Added with no value: a flag is turned on, a slider starts at its seed.
        const text =
          typed !== '' || exists
            ? typed
            : isBooleanParam(param)
              ? 'true'
              : getEffectiveUIType(param) === 'slider'
                ? sliderSeed(param)
                : '';
        if (!exists) {
          nextRows.push({ type: 'param', key: param.key });
          added += 1;
        } else if (
          text === '' ||
          valueToText(toFormValue(param, text).value) ===
            valueToText(form.getFieldValue(namePath))
        ) {
          continue;
        } else {
          updated += 1;
        }
        if (text !== '') {
          const converted = toFormValue(param, text);
          form.setFieldValue(namePath, converted.value);
          if (converted.raw) nextRaw.add(param.key);
          else nextRaw.delete(param.key);
          toValidate.push(namePath);
        }
      } else if (allowCustom) {
        const typed = arg.value.trim();
        const existing = nextRows.find(
          (row) => row.type === 'custom' && row.name === arg.name,
        );
        if (!existing) {
          const id = nextCustomId();
          const definedAt = nextRows.findIndex(
            (row) => row.type === 'param' && row.key === arg.name,
          );
          if (definedAt >= 0) {
            // Takes the defined row's place, so the flag is not sent twice.
            nextRows[definedAt] = { type: 'custom', id, name: arg.name };
            form.setFieldValue([RUNTIME_PARAMS_NAMESPACE, arg.name], undefined);
            nextRaw.delete(arg.name);
            updated += 1;
          } else {
            nextRows.push({ type: 'custom', id, name: arg.name });
            added += 1;
          }
          form.setFieldValue([RUNTIME_CUSTOM_PARAMS_NAMESPACE, id], typed);
          toValidate.push([RUNTIME_CUSTOM_PARAMS_NAMESPACE, id]);
        } else if (existing.type === 'custom') {
          const namePath: [string, string] = [
            RUNTIME_CUSTOM_PARAMS_NAMESPACE,
            existing.id,
          ];
          if (
            typed !== '' &&
            typed !== valueToText(form.getFieldValue(namePath))
          ) {
            form.setFieldValue(namePath, typed);
            toValidate.push(namePath);
            updated += 1;
          }
        }
      }
    }

    setRows(nextRows);
    setRawKeys(nextRaw);
    setLastResult(added + updated > 0 ? { added, updated } : null);
    clearPendingInput();
    scheduleValidation(toValidate);
    onEdit?.();
  };

  const describeBatch = (
    args: ReadonlyArray<RuntimeArg>,
  ): RuntimeParamBatchPreviewEntry[] => {
    // Values earlier entries of this batch would leave, so a flag named twice
    // reads as new, then update, as applying it does.
    const pending = new Map<string, string>();
    // Flags an earlier entry of this batch turns into a custom row.
    const customInBatch = new Set<string>();
    return args.map((arg) => {
      const param = customInBatch.has(arg.name)
        ? undefined
        : definedParamFor(arg, rows);
      if (!param) customInBatch.add(arg.name);
      // A custom argument replaces the defined row of the same flag.
      const existing = param
        ? rows.find((row) => row.type === 'param' && row.key === param.key)
        : (rows.find((row) => row.type === 'custom' && row.name === arg.name) ??
          rows.find((row) => row.type === 'param' && row.key === arg.name));
      const pendingKey = arg.name;
      const exists = !!existing || pending.has(pendingKey);
      const stored = !existing
        ? ''
        : existing.type === 'param'
          ? form.getFieldValue([RUNTIME_PARAMS_NAMESPACE, existing.key])
          : form.getFieldValue([RUNTIME_CUSTOM_PARAMS_NAMESPACE, existing.id]);
      const current = pending.get(pendingKey) ?? valueToText(stored);
      const text = arg.value.trim();
      // A control keeps the value, not its quotes: compare what it would hold.
      const held = param ? valueToText(toFormValue(param, text).value) : text;
      const changes = exists && text !== '' && held !== current;
      if (text !== '' || !exists) pending.set(pendingKey, held);
      const change = changes && current !== '' ? `${current} → ${text}` : text;
      const syntaxIssue = checkArgSyntax(text);
      const syntaxWarning = syntaxIssue
        ? syntaxMessage(syntaxIssue)
        : undefined;
      if (param) {
        if (param.presetTarget === 'ENV') {
          const envIssue = checkRuntimeParamValue(param, text);
          return {
            name: arg.name,
            label: param.description ?? undefined,
            change,
            tag: !exists ? 'new' : changes ? 'update' : 'noChange',
            isCustom: false,
            warning: isQuotedEnvValue(text)
              ? t('session.launcher.EnvironmentVariableValueQuoted')
              : envIssue
                ? issueMessage(envIssue)
                : undefined,
          };
        }
        const issue = checkRuntimeParamValue(param, plainValueOf(param, text));
        return {
          name: arg.name,
          label: param.description ?? undefined,
          change,
          tag: !exists ? 'new' : changes ? 'update' : 'noChange',
          isCustom: false,
          warning:
            syntaxWarning ??
            (issue
              ? issueMessage(issue)
              : isSingleLiteralValue(text)
                ? undefined
                : t('modelService.RuntimeParamWarnSentAsOneValue')),
        };
      }
      return {
        name: arg.name,
        change,
        tag: !allowCustom
          ? 'unsupported'
          : !exists
            ? 'new'
            : changes
              ? 'update'
              : 'noChange',
        isCustom: true,
        warning: syntaxWarning,
      };
    });
  };

  const toggleRaw = (param: RuntimeVariantPresetDef) => {
    const namePath: [string, string] = [RUNTIME_PARAMS_NAMESPACE, param.key];
    const text = valueToText(form.getFieldValue(namePath));
    const nextRaw = new Set(rawKeys);
    if (rawKeys.has(param.key)) {
      const next =
        text === '' && getEffectiveUIType(param) === 'slider'
          ? sliderSeed(param)
          : text;
      form.setFieldValue(namePath, toFormValue(param, next).value);
      nextRaw.delete(param.key);
    } else {
      form.setFieldValue(namePath, text === '' ? undefined : text);
      nextRaw.add(param.key);
    }
    setRawKeys(nextRaw);
    if (text !== '') scheduleValidation([namePath]);
  };

  const removeRow = (row: Row) => {
    if (row.type === 'param') {
      form.setFieldValue([RUNTIME_PARAMS_NAMESPACE, row.key], undefined);
      const nextRaw = new Set(rawKeys);
      nextRaw.delete(row.key);
      setRawKeys(nextRaw);
    } else {
      form.setFieldValue([RUNTIME_CUSTOM_PARAMS_NAMESPACE, row.id], undefined);
    }
    setRows(rows.filter((r) => r !== row));
    setLastResult(null);
    onEdit?.();
  };

  const handleReset = () => {
    clearPendingInput();
    form.setFieldValue(RUNTIME_PARAMS_NAMESPACE, {});
    form.setFieldValue(RUNTIME_CUSTOM_PARAMS_NAMESPACE, {});
    setRows(requiredRows());
    setRawKeys(new Set());
    setLastResult(null);
    onEdit?.();
  };

  if (!groups && !allowCustom) return null;

  return (
    <Collapsible
      className="bai-collapsible-section"
      defaultIsOpen
      trigger={
        <BAIFlex justify="between" align="center" style={{ flex: 1 }}>
          <span>{t('modelService.RuntimeParamTitle')}</span>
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
            isDisabled={rows.length === 0}
          />
        </BAIFlex>
      }
    >
      {rows.length === 0 ? (
        <div style={{ marginBottom: token('--spacing-3') }}>
          <BAIText type="secondary">
            {t('modelService.RuntimeParamEmpty')}
          </BAIText>
        </div>
      ) : null}
      {rows.map((row) => {
        if (row.type === 'custom') {
          return (
            <CustomParameterRow
              key={row.id}
              row={row}
              runtimeVariant={runtimeVariant}
              onRemove={() => removeRow(row)}
            />
          );
        }
        const param = paramByKey.get(row.key);
        return param ? (
          <DefinedParameterRow
            key={row.key}
            param={param}
            runtimeVariant={runtimeVariant}
            allowCustom={allowCustom}
            isRaw={rawKeys.has(row.key)}
            onToggleRaw={() => toggleRaw(param)}
            onRemove={() => removeRow(row)}
          />
        ) : null;
      })}
      {/* Arguments typed here and not applied are not part of the revision;
          leaving them in the input is an error, on blur and on submit. */}
      <Form.Item
        name={RUNTIME_PARAM_INPUT_FIELD}
        validateTrigger="onBlur"
        rules={[
          {
            validator: async (_rule: unknown, current: unknown) => {
              const count = parseRuntimeArgs(valueToText(current), {
                knownNames: new Set(paramByKey.keys()),
              }).length;
              if (count > 0) {
                throw new Error(
                  t('modelService.RuntimeParamPendingInput', { count }),
                );
              }
            },
          },
        ]}
        style={{ marginBottom: 0 }}
      >
        <RuntimeParameterAddInput
          runtimeVariant={runtimeVariant}
          params={params}
          addedKeys={
            new Set(
              rows.flatMap((row) => (row.type === 'param' ? [row.key] : [])),
            )
          }
          allowCustom={allowCustom}
          describeBatch={describeBatch}
          onApply={applyArgs}
          onFocus={() =>
            form.setFields([{ name: RUNTIME_PARAM_INPUT_FIELD, errors: [] }])
          }
        />
      </Form.Item>
      <div style={{ marginTop: token('--spacing-2') }}>
        {lastResult ? (
          <div role="status">
            <BAIText size="sm">
              {t('modelService.RuntimeParamApplied', lastResult)}
            </BAIText>
          </div>
        ) : null}
        <BAIText type="secondary" size="sm">
          {t('modelService.RuntimeParamAddHint')}{' '}
          {allowCustom
            ? t('modelService.RuntimeParamCustomHint')
            : t('modelService.RuntimeParamDefinedOnlyHint')}{' '}
          {t('modelService.RuntimeParamQuoteHint')}
        </BAIText>
      </div>
      <ResultingArgs rows={rows} paramByKey={paramByKey} />
    </Collapsible>
  );
};

interface ParameterRowProps {
  name: string;
  /** What the parameter does; the flag is the row's only title. */
  caption?: string;
  docUrl?: string;
  isCustom?: boolean;
  isRequired?: boolean;
  children: React.ReactNode;
}

/** One added parameter: its flag and caption on the left, its control on the right. */
const ParameterRow: React.FC<ParameterRowProps> = ({
  name,
  caption,
  docUrl,
  isCustom,
  isRequired,
  children,
}) => {
  const { t } = useTranslation();
  const { hideExternalLinks } = useEffectiveLoginConfig();
  return (
    <div {...stylex.props(styles.row)}>
      <div {...stylex.props(styles.rowInfo)}>
        <BAIFlex gap="xs" align="center" wrap="wrap">
          <BAIText monospace strong>
            {name}
          </BAIText>
          {isRequired ? (
            <BAIText type="danger" aria-hidden>
              *
            </BAIText>
          ) : null}
          {isCustom ? (
            <Token size="sm" label={t('modelService.RuntimeParamCustom')} />
          ) : null}
          {docUrl && !hideExternalLinks ? (
            <Link
              href={docUrl}
              target="_blank"
              rel="noreferrer"
              label={t('modelService.RuntimeParamDocs')}
              tooltip={t('modelService.RuntimeParamDocs')}
            >
              <ExternalLink size="1em" />
            </Link>
          ) : null}
        </BAIFlex>
        {caption ? (
          <BAIText type="secondary" size="sm">
            {caption}
          </BAIText>
        ) : null}
      </div>
      <div {...stylex.props(styles.rowControl)}>
        {/* Renders the messages of the `noStyle` item inside `children`. */}
        <Form.Item style={{ marginBottom: 0 }}>{children}</Form.Item>
      </div>
    </div>
  );
};

interface ResultingArgsProps {
  rows: ReadonlyArray<Row>;
  paramByKey: ReadonlyMap<string, RuntimeVariantPresetDef>;
}

/** What the rows amount to, as typed: the arguments, and the environment variables. */
const ResultingArgs: React.FC<ResultingArgsProps> = ({ rows, paramByKey }) => {
  const { t } = useTranslation();
  const defined = Form.useWatch(RUNTIME_PARAMS_NAMESPACE) as
    RuntimeParameterValues | undefined;
  const custom = Form.useWatch(RUNTIME_CUSTOM_PARAMS_NAMESPACE) as
    RuntimeCustomParamValues | undefined;

  const envParts: string[] = [];
  const argParts: string[] = [];
  for (const row of rows) {
    if (row.type === 'custom') {
      argParts.push(
        formatExtraArgs([{ name: row.name, value: custom?.[row.id] ?? '' }]),
      );
      continue;
    }
    const param = paramByKey.get(row.key);
    const text = valueToText(defined?.[row.key]);
    if (!param || text === '') continue;
    if (param.presetTarget === 'ENV') {
      envParts.push(`${param.key}=${text}`);
    } else if (param.valueType !== 'FLAG') {
      argParts.push(`${param.key} ${text.trim()}`);
    } else if (['true', '1'].includes(text.trim().toLowerCase())) {
      // The manager passes a flag only for these values; anything else,
      // a warned-about "yes" included, leaves the flag out.
      argParts.push(param.key);
    }
  }
  const args = argParts.filter(Boolean).join(' ');
  const envs = envParts.join('\n');
  if (!args && !envs) return null;

  return (
    <>
      {args ? (
        <CodeBlock
          code={args}
          language="bash"
          title={t('modelService.RuntimeParamResult')}
          data-testid="runtime-param-result-args"
          hasLanguageLabel={false}
          isWrapped
          size="sm"
          width="100%"
          xstyle={styles.result}
        />
      ) : null}
      {/* Environment variables are not arguments: their own block, one a line. */}
      {envs ? (
        <CodeBlock
          code={envs}
          language="bash"
          title={t('modelService.RuntimeParamResultEnv')}
          data-testid="runtime-param-result-env"
          hasLanguageLabel={false}
          isWrapped
          size="sm"
          width="100%"
          xstyle={styles.result}
        />
      ) : null}
    </>
  );
};

interface SliderWithValueProps {
  /** Injected by `Form.Item`. */
  value?: number;
  /** Injected by `Form.Item`. */
  onChange?: (value: number) => void;
  label: string;
  min: number;
  max: number;
  step: number;
}

/**
 * A slider with its value beside it in a fixed-width box. Astryx's own value
 * text is as wide as its digits, so the track resized while dragging.
 */
const SliderWithValue: React.FC<SliderWithValueProps> = ({
  value,
  onChange,
  label,
  min,
  max,
  step,
}) => {
  const decimals = (String(step).split('.')[1] ?? '').length;
  const valueChars = Math.max(
    min.toFixed(decimals).length,
    max.toFixed(decimals).length,
  );
  return (
    <BAIFlex gap="sm" align="start">
      <div style={{ flex: 1, minWidth: 0 }}>
        <BAISlider
          aria-label={label}
          width="100%"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onChange}
          valueDisplay="none"
          formatValue={(next: number) => next.toFixed(decimals)}
          containerClassName="bai-runtime-param-slider"
          marks={[
            { value: min, label: String(min) },
            { value: max, label: String(max) },
          ]}
        />
      </div>
      <BAIText
        monospace
        style={{ width: `${valueChars}ch`, textAlign: 'right', flex: 'none' }}
      >
        {/* Fixed decimals, so the digits do not shift while dragging. */}
        {typeof value === 'number' ? value.toFixed(decimals) : value}
      </BAIText>
    </BAIFlex>
  );
};

/** The form control a defined parameter is edited with. */
const RuntimeParamControl: React.FC<{
  param: RuntimeVariantPresetDef;
  control: PresetUIType;
  label: string;
  rules: React.ComponentProps<typeof Form.Item>['rules'];
}> = ({ param, control, label, rules }) => {
  const { t } = useTranslation();
  const defaultPlaceholder = param.defaultValue ?? undefined;
  switch (control) {
    case 'slider': {
      const min = param.slider?.min ?? 0;
      const max = param.slider?.max ?? 100;
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          noStyle
          rules={rules}
        >
          {/* No number box beside it: the raw-value switch is the way to
                type a value. */}
          <SliderWithValue
            label={label}
            min={min}
            max={max}
            step={param.slider?.step ?? 1}
          />
        </Form.Item>
      );
    }
    case 'number_input': {
      const isInt = param.valueType === 'INT';
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          noStyle
          rules={rules}
        >
          {/* `min`/`max` are not passed: `NumberInput` would clamp, and the
                rule above warns instead. */}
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
          noStyle
          rules={rules}
        >
          <BAISelect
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
          noStyle
          valuePropName="checked"
          rules={rules}
        >
          <BAICheckboxInput>{t('general.Enable')}</BAICheckboxInput>
        </Form.Item>
      );
    case 'text_input':
    default:
      return (
        <Form.Item
          name={[RUNTIME_PARAMS_NAMESPACE, param.key]}
          noStyle
          rules={rules}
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

interface DefinedParameterRowProps {
  param: RuntimeVariantPresetDef;
  runtimeVariant: string;
  /** Whether the runtime takes custom arguments, which the agent shell-splits. */
  allowCustom: boolean;
  isRaw: boolean;
  onToggleRaw: () => void;
  onRemove: () => void;
}

const DefinedParameterRow: React.FC<DefinedParameterRowProps> = ({
  param,
  runtimeVariant,
  allowCustom,
  isRaw,
  onToggleRaw,
  onRemove,
}) => {
  const { t } = useTranslation();
  const issueMessage = useIssueMessage();
  const argSyntaxRules = useArgSyntaxRules();
  const namePath = [RUNTIME_PARAMS_NAMESPACE, param.key];
  const value = Form.useWatch(namePath);

  const label = param.displayName ?? param.name;
  const uiType = getEffectiveUIType(param);
  const control = isRaw ? 'text_input' : uiType;
  const canUseControl = isRepresentable(param, uiType, valueToText(value));

  const rules = [
    ...(param.required
      ? [
          {
            required: true,
            message: t('general.ValueRequired', { name: label }),
          },
        ]
      : []),
    // A value outside the server's definition is sent as typed, with a warning.
    {
      warningOnly: true,
      validator: async (_rule: unknown, current: unknown) => {
        const issue = checkRuntimeParamValue(
          param,
          plainValueOf(param, valueToText(current)),
        );
        if (issue) throw new Error(issueMessage(issue));
      },
    },
    ...(param.presetTarget === 'ENV'
      ? [
          {
            warningOnly: true,
            validator: async (_rule: unknown, current: unknown) => {
              if (isQuotedEnvValue(valueToText(current))) {
                throw new Error(
                  t('session.launcher.EnvironmentVariableValueQuoted'),
                );
              }
            },
          },
        ]
      : [
          ...argSyntaxRules,
          // Typed here, the text is one value; only the add input reroutes it.
          {
            warningOnly: true,
            validator: async (_rule: unknown, current: unknown) => {
              const text = valueToText(current);
              if (checkArgSyntax(text) || isSingleLiteralValue(text)) return;
              throw new Error(
                [
                  t('modelService.RuntimeParamWarnSentAsOneValue'),
                  allowCustom && !param.required
                    ? t('modelService.RuntimeParamWarnSentAsOneValueFix')
                    : '',
                ]
                  .filter(Boolean)
                  .join(' '),
              );
            },
          },
        ]),
  ];

  return (
    <ParameterRow
      name={param.key}
      caption={param.description ?? undefined}
      docUrl={
        param.presetTarget === 'ARGS'
          ? getRuntimeParamDocUrl(runtimeVariant, param.key)
          : undefined
      }
      isRequired={param.required}
    >
      <BAIFlex gap="xs" align="center">
        <div style={{ flex: 1, minWidth: 0 }}>
          <RuntimeParamControl
            param={param}
            control={control}
            label={label}
            rules={rules}
          />
        </div>
        {/* A typing control already takes any value; the switch is for the
            ones that cannot (slider, select), and for getting back from a
            value that put the row into raw mode. */}
        {uiType === 'slider' || uiType === 'select' || isRaw ? (
          <IconButton
            variant="ghost"
            size="sm"
            icon={
              isRaw ? (
                <SlidersHorizontal size="1em" />
              ) : (
                <TextCursorInput size="1em" />
              )
            }
            label={
              isRaw
                ? t('modelService.RuntimeParamUseControl')
                : t('modelService.RuntimeParamUseRawValue')
            }
            tooltip={
              !isRaw
                ? t('modelService.RuntimeParamUseRawValue')
                : canUseControl
                  ? t('modelService.RuntimeParamUseControl')
                  : t('modelService.RuntimeParamCannotUseControl')
            }
            isDisabled={isRaw && !canUseControl}
            onClick={onToggleRaw}
          />
        ) : null}
        {!param.required ? (
          <IconButton
            variant="ghost"
            size="sm"
            icon={<X size="1em" />}
            label={t('modelService.RuntimeParamRemove', { name: param.key })}
            tooltip={t('modelService.RuntimeParamRemove', { name: param.key })}
            onClick={onRemove}
          />
        ) : null}
      </BAIFlex>
    </ParameterRow>
  );
};

interface CustomParameterRowProps {
  row: RuntimeCustomParamRow;
  runtimeVariant: string;
  onRemove: () => void;
}

const CustomParameterRow: React.FC<CustomParameterRowProps> = ({
  row,
  runtimeVariant,
  onRemove,
}) => {
  const { t } = useTranslation();
  const argSyntaxRules = useArgSyntaxRules();
  return (
    <ParameterRow
      name={row.name}
      caption={t('modelService.RuntimeParamCustomDescription')}
      docUrl={getRuntimeParamDocUrl(runtimeVariant, row.name)}
      isCustom
    >
      <BAIFlex gap="xs" align="center">
        <div style={{ flex: 1, minWidth: 0 }}>
          <Form.Item
            name={[RUNTIME_CUSTOM_PARAMS_NAMESPACE, row.id]}
            noStyle
            rules={argSyntaxRules}
          >
            <BAITextInput aria-label={row.name} />
          </Form.Item>
        </div>
        <IconButton
          variant="ghost"
          size="sm"
          icon={<X size="1em" />}
          label={t('modelService.RuntimeParamRemove', { name: row.name })}
          tooltip={t('modelService.RuntimeParamRemove', { name: row.name })}
          onClick={onRemove}
        />
      </BAIFlex>
    </ParameterRow>
  );
};

export default RuntimeParameterFormSection;
