/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 antd `Slider` → Astryx `Slider` (MAPPING §4). This wrapper has **no** call
 sites left in `react/src`, `packages/backend.ai-ui/src` or `e2e` (grepped, not
 guessed), so the frontier rule does not apply and the props are re-based on
 Astryx's `SliderSingleProps` rather than antd's.

 PILOT-DECISIONs:
 - antd `marks` was `Record<number, ReactNode>`; Astryx takes
   `{value, label?: string}[]` with a **string** label. The blank `' '` spacer
   marks the antd version emitted for the in-between steps become marks with no
   label at all, which is what they always meant.
 - antd `tooltip={{formatter}}` → `formatValue` + `valueDisplay="tooltip"`
   (the Astryx default). `tooltip.open` / `tooltip.placement` have no
   equivalent and no consumer.
 - Name it with `aria-label`, or put it in a `Form.Item` whose label names it.
*/
import {
  BAISlider,
  type BAISliderProps,
  useControllableValue,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';

export type StepType =
  | {
      value: number | string;
      label: string;
    }
  | number
  | string;
// The single-value branch of ui-common's Slider (no field chrome).
type SliderSingleProps = Extract<BAISliderProps, { value?: number }>;
interface NonLinearSliderProps extends Omit<
  SliderSingleProps,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'marks'
  | 'formatValue'
  | 'min'
  | 'max'
> {
  steps: StepType[];
  value?: number | string;
  defaultValue?: number | string;
  onChange?: (value: number | string, label: string) => void;
}
const NonLinearSlider: React.FC<NonLinearSliderProps> = ({
  value,
  defaultValue,
  onChange,
  steps,
  ...sliderProps
}) => {
  'use memo';
  const normalizedSteps = steps.map((step) => {
    if (_.isNumber(step) || _.isString(step)) {
      return {
        value: step,
        label: step.toString(),
      };
    }
    return step;
  });

  const initialValue = defaultValue ?? normalizedSteps[0]?.value;
  // An undefined `value` leaves the slider uncontrolled.
  const [controlledValue, setControlledValue] = useControllableValue(
    value === undefined
      ? { defaultValue: initialValue, onChange }
      : { value, defaultValue: initialValue, onChange },
  );

  const isFirstAndLast = (index: number) =>
    index === 0 || index === normalizedSteps.length - 1;

  // Only the first and last steps carry a visible label; the rest are bare
  // ticks (antd needed a `' '` placeholder for that, Astryx does not).
  const allMarks = normalizedSteps.map((step, index) => ({
    value: index,
    label: isFirstAndLast(index) ? step.label : undefined,
  }));

  return (
    <BAISlider
      {...sliderProps}
      marks={allMarks}
      value={_.findIndex(normalizedSteps, { value: controlledValue })}
      min={0}
      max={normalizedSteps.length - 1}
      formatValue={(rawValue: number) => normalizedSteps[rawValue]?.label ?? ''}
      onChange={(rawValue: number) => {
        setControlledValue(
          normalizedSteps[rawValue]?.value,
          normalizedSteps[rawValue]?.label,
        );
      }}
    />
  );
};

export default NonLinearSlider;
