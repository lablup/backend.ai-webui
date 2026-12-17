/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useRuntimeParameterSchemaQuery } from '../__generated__/useRuntimeParameterSchemaQuery.graphql';
import { parseRuntimeVariantPresetUIOption } from 'backend.ai-ui';
import { useMemo } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** Target for how the preset value is applied to the inference container. */
export type PresetTarget = 'ENV' | 'ARGS';

/** Data type for preset value validation. */
export type PresetValueType = 'STR' | 'INT' | 'FLOAT' | 'BOOL' | 'FLAG';

/** UI rendering type for the preset control. */
export type PresetUIType =
  'slider' | 'number_input' | 'select' | 'checkbox' | 'text_input';

export interface SelectOption {
  value: string;
  label: string;
}

/** A single runtime variant preset from the API. */
export interface RuntimeVariantPresetDef {
  /**
   * UUID of the preset. Used to build the standalone
   * `runtimeVariantPresetValues` list (`{ presetId, value }`) that is sent as
   * its own mutation variable, decoupled from env vars / EXTRA_ARGS.
   */
  entityId: string;
  /** Preset name (unique identifier within the variant). */
  name: string;
  /** Human-readable description of the parameter. */
  description: string | null;
  /** Display ordering (lower = shown first). */
  rank: number;
  /** UI category group (e.g., 'model_loading', 'resource_memory'). */
  category: string | null;
  /** Human-readable display label for the UI. */
  displayName: string | null;
  /** How the value is applied: ENV or ARGS. */
  presetTarget: PresetTarget;
  /** Data type for parsing/serialization. */
  valueType: PresetValueType;
  /** Default value (as string). */
  defaultValue: string | null;
  /** Env key or CLI flag key (e.g., '--dtype' or 'HF_TOKEN'). */
  key: string;
  /** UI rendering type. */
  uiType: PresetUIType | null;
  /** Slider config (min/max/step). */
  slider: { min: number; max: number; step: number } | null;
  /** Number input config (min/max). */
  number: { min: number | null; max: number | null } | null;
  /** Select/radio options. */
  choices: { items: ReadonlyArray<SelectOption> } | null;
  /** Text input placeholder. */
  text: { placeholder: string | null } | null;
  /** Whether this parameter must be filled in before submitting a deployment. */
  required: boolean;
}

/** Group of presets within the same category. */
export interface RuntimeParameterGroup {
  category: string;
  params: RuntimeVariantPresetDef[];
}

/**
 * Hook that fetches runtime variant presets from the API and returns them
 * grouped by category and sorted by rank.
 *
 * One query finds the runtime variant by name and reads its presets
 * (`runtimeVariant.presets`, ordered by rank).
 *
 * @param runtimeVariant - The selected runtime variant name (e.g., "vllm", "sglang")
 * @returns Grouped preset definitions, or null if the variant has no presets
 */
export function useRuntimeParameterSchema(
  runtimeVariant: string | undefined,
): RuntimeParameterGroup[] | null {
  const data = useLazyLoadQuery<useRuntimeParameterSchemaQuery>(
    graphql`
      query useRuntimeParameterSchemaQuery($filter: RuntimeVariantFilter) {
        publicRuntimeVariants(filter: $filter, limit: 1) @catch(to: RESULT) {
          items {
            id
            entityId
            name
            presets(orderBy: [{ rank: ASC }], limit: 100) {
              items {
                id
                entityId
                name
                description
                rank
                category
                displayName
                required
                presetTarget
                valueType
                defaultValue
                key
                uiOption
              }
            }
          }
        }
      }
    `,
    {
      filter: runtimeVariant
        ? { name: { equals: runtimeVariant } }
        : { name: { equals: '__none__' } },
    },
    { fetchPolicy: 'store-or-network' },
  );

  return useMemo(() => {
    if (!runtimeVariant) return null;

    const variant =
      data.publicRuntimeVariants?.ok === true
        ? data.publicRuntimeVariants.value?.items?.[0]
        : null;
    const nodes = variant?.presets.items ?? [];
    if (nodes.length === 0) return null;

    const presets: RuntimeVariantPresetDef[] = nodes.map((node) => {
      const uiOption = parseRuntimeVariantPresetUIOption(node.uiOption);
      return {
        entityId: node.entityId,
        name: node.name,
        description: node.description ?? null,
        rank: node.rank,
        category: node.category ?? null,
        displayName: node.displayName ?? null,
        required: node.required,
        presetTarget: node.presetTarget as PresetTarget,
        valueType: node.valueType as PresetValueType,
        defaultValue: node.defaultValue ?? null,
        key: node.key,
        uiType: (uiOption.uiType as PresetUIType) ?? null,
        slider: uiOption.slider,
        number: uiOption.number,
        choices: uiOption.choices,
        text: uiOption.text,
      };
    });

    // Group by category, maintaining rank order (already sorted by API)
    const grouped = new Map<string, RuntimeVariantPresetDef[]>();
    for (const preset of presets) {
      const cat = preset.category ?? 'general';
      const group = grouped.get(cat) ?? [];
      group.push(preset);
      grouped.set(cat, group);
    }

    // Convert to array preserving insertion order (which follows rank due to API ordering)
    return Array.from(grouped.entries()).map(([category, params]) => ({
      category,
      params,
    }));
  }, [runtimeVariant, data]);
}

/**
 * A single runtime variant preset value, keyed by preset id.
 *
 * Matches the backend's `RuntimeVariantPresetValue` / `RuntimeVariantPresetValueInput`
 * (`{ presetId, value }`) on `modelRuntimeConfig`. Preset values are their own
 * variable — queried and mutated independently of environment variables.
 */
export interface RuntimeVariantPresetValueEntry {
  /** UUID of the `RuntimeVariantPreset` this value applies to. */
  presetId: string;
  /** The user-provided value, serialized as a string. */
  value: string;
}

/**
 * Walk the grouped preset tree and return each user-touched, non-empty
 * parameter whose value differs from its preset default, paired with that
 * value. This is the single definition of "explicit override" — both the
 * submit payload ({@link buildRuntimeVariantPresetValues}) and the human-
 * readable review rows derive from it, so the filter lives in one place.
 *
 * The control state (`values`) is keyed by `param.key` (the UI binding).
 */
export function collectTouchedRuntimePresetParams(
  groups: RuntimeParameterGroup[],
  values: Record<string, string>,
  touchedKeys: Set<string>,
): Array<{ param: RuntimeVariantPresetDef; value: string }> {
  const result: Array<{ param: RuntimeVariantPresetDef; value: string }> = [];
  for (const group of groups) {
    for (const param of group.params) {
      if (!touchedKeys.has(param.key)) continue;
      const value = values[param.key];
      if (value === undefined || value === '') continue;
      if (param.defaultValue !== null && param.defaultValue === value) continue;
      result.push({ param, value });
    }
  }
  return result;
}

/**
 * Collect runtime-variant preset values as a standalone list keyed by preset
 * id, to be sent as `modelRuntimeConfig.runtimeVariantPresetValues` (separate
 * from `environ`).
 *
 * Every user-touched, non-empty value is sent — including values equal to the
 * preset default. A value the user explicitly interacted with is an explicit
 * choice, so it must always reach the backend rather than being silently
 * trimmed away when it happens to match the default.
 *
 * The control state (`values`) is keyed by `param.key` (the UI binding); this
 * maps each touched key back to its preset `entityId`.
 */
export function buildRuntimeVariantPresetValues(
  groups: RuntimeParameterGroup[],
  values: Record<string, string>,
  touchedKeys: Set<string>,
): RuntimeVariantPresetValueEntry[] {
  return collectTouchedRuntimePresetParams(groups, values, touchedKeys).map(
    ({ param, value }) => ({
      presetId: param.entityId,
      value,
    }),
  );
}
