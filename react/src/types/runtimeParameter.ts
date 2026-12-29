/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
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
