/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 PILOT-DECISION — `extraMarks` keeps the antd-shaped position-keyed map so call
 sites keep passing it; `toAstryxMarks` turns it into Astryx's string-labelled
 array, flattening a JSX label to its text (no text, or `null`: a bare tick).

 PILOT-DECISION — Astryx `Slider` has no slot or per-mark styling, so a mark's
 `style` and the `warn` track tint are accepted and ignored.
*/
import {
  convertToBinaryUnit,
  formatNumber,
  parseValueWithUnit,
} from '../helper';
import { nodeToAccessibleLabel } from '../helper/astryxLabel';
import { useBAIi18n } from '../hooks/useBAIi18n';
import useControllableValue from '../hooks/useControllableValue';
import { useUpdatableState } from '../hooks/useUpdatableState';
import BAIDynamicUnitInputNumber, {
  BAIDynamicUnitInputNumberProps,
} from './BAIDynamicUnitInputNumber';
import BAIFlex from './BAIFlex';
import BAISlider from './BAISlider';
import * as _ from 'lodash-es';
import React, { useEffect, useMemo, useState } from 'react';

/**
 * antd's `SliderMarks`, restated locally (the antd type import is what kept
 * this module in the antd import graph — P15).
 */
export type BAISliderMarks = Record<
  string | number,
  React.ReactNode | { style?: React.CSSProperties; label?: React.ReactNode }
>;

/** antd's position-keyed map -> Astryx's sorted `{value, label}` array. */
const toAstryxMarks = (
  marks: BAISliderMarks,
): Array<{ value: number; label?: string }> =>
  _.sortBy(
    _.map(marks, (mark, key) => {
      const node =
        mark && typeof mark === 'object' && 'label' in mark
          ? (mark as { label?: React.ReactNode }).label
          : (mark as React.ReactNode);
      const label = nodeToAccessibleLabel(node ?? null);
      return { value: Number(key), label: label === '' ? undefined : label };
    }),
    'value',
  );

export interface BAIDynamicUnitInputNumberWithSliderProps extends BAIDynamicUnitInputNumberProps {
  extraMarks?: BAISliderMarks;
  hideSlider?: boolean;
  warn?: string;
  step?: number;
  inputMinWidth?: number;
  addonPrefix?: React.ReactNode;
  addonSuffix?: React.ReactNode;
}
const BAIDynamicUnitInputNumberWithSlider: React.FC<
  BAIDynamicUnitInputNumberWithSliderProps
> = ({
  min = '0m',
  max = '32g',
  warn: _warn,
  units = ['m', 'g'],
  extraMarks,
  hideSlider,
  step = 0.05,
  addonPrefix,
  addonSuffix,
  defaultUnit,
  ...otherProps
}) => {
  const [value, setValue] = useControllableValue<string | undefined | null>(
    otherProps,
    {
      defaultValue: undefined,
    },
  );
  const { t } = useBAIi18n();
  const minGiB = useMemo(() => convertToBinaryUnit(min, 'g', 2), [min]);
  const maxGiB = useMemo(() => convertToBinaryUnit(max, 'g', 2), [max]);
  const valueGiB = useMemo(
    () => convertToBinaryUnit(value || '0g', 'g', 2),
    [value],
  );

  // FIXME: this is a workaround to fix the issue that the value is not updated when the value is controlled
  const [key, updateKey] = useUpdatableState('first');
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updateKey(value?.toString());
    }, 0);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 190px leaves 83px for the number (~8px a character); 242px is the input's
  // share at the 1280px session launcher, which keeps one line there.
  const numberLength = value ? String(parseValueWithUnit(value)[0]).length : 0;
  const fittedMinWidth = _.clamp(107 + 8 * numberLength, 190, 242);
  // A slider that changes lines under a pressed pointer jumps to another value.
  const [pressedMinWidth, setPressedMinWidth] = useState<number>();
  const inputColumnMinWidth = pressedMinWidth ?? fittedMinWidth;
  const isLongNumber = inputColumnMinWidth > 190;

  const isMinOversMaxValue =
    _.isNumber(minGiB?.number) &&
    _.isNumber(maxGiB?.number) &&
    minGiB?.number > maxGiB?.number;

  const filterOutInvalidMarks = (marks: BAISliderMarks) =>
    toAstryxMarks(
      _.omitBy({ ...marks }, (_option, key) => {
        const markNumber = parseFloat(key);
        return (
          minGiB &&
          maxGiB &&
          (minGiB?.number > markNumber || maxGiB?.number < markNumber)
        );
      }),
    );

  return (
    // The slider moves under the input when the two do not fit on one line.
    <BAIFlex direction="row" gap={['xs', 'md']} align="start" wrap="wrap">
      <BAIFlex
        style={{
          flex: 2,
          minWidth: isLongNumber
            ? `min(${inputColumnMinWidth}px, 100%)`
            : inputColumnMinWidth,
        }}
        direction="column"
        align="stretch"
      >
        <BAIDynamicUnitInputNumber
          {...otherProps}
          key={key}
          min={min}
          max={max}
          units={units}
          defaultUnit={defaultUnit}
          value={value}
          onChange={(nextValue) => {
            setValue(nextValue);
          }}
          style={{
            width: '100%',
          }}
          roundStep={step}
          // antd's `changeOnBlur` is gone with `InputNumberProps`: the Astryx
          // number field commits on change and rounds on blur unconditionally,
          // so there is no "only commit on blur" mode left to toggle.
          addonPrefix={addonPrefix}
          addonSuffix={addonSuffix}
        />
      </BAIFlex>
      <BAIFlex
        direction="column"
        align="stretch"
        onPointerDownCapture={({ pointerId }) => {
          setPressedMinWidth(fittedMinWidth);
          // On `window`: the pointer may be let go anywhere.
          const listeners = new AbortController();
          const release = (event: PointerEvent) => {
            if (event.pointerId !== pointerId) return;
            listeners.abort();
            setPressedMinWidth(undefined);
          };
          window.addEventListener('pointerup', release, listeners);
          window.addEventListener('pointercancel', release, listeners);
        }}
        style={{
          flex: 3,
          // For a long number, one line only while the 2:3 split still gives the
          // input its minimum.
          minWidth: hideSlider
            ? 0
            : isLongNumber
              ? `min(${inputColumnMinWidth * 1.5}px, 100%)`
              : 100,
          // Centres the 20px slider thumb on the input.
          paddingTop: 'calc((var(--size-element-md) - 20px) / 2)',
          ...(hideSlider && {
            visibility: 'hidden',
            height: 0,
          }),
        }}
      >
        <BAIFlex direction="column" align="stretch">
          {/* {warn && (
            <BAIFlex
              direction="row"
              style={{
                position: 'absolute',
                left: 0,
                top: 14.5,
                width: '100%',
                height: 4,
                padding: '0 5px',
              }}
              align="start"
            >
              <div
                style={{
                  width: warnPercent + '%',
                  height: 4,
                }}
              ></div>
              <div
                style={{
                  marginTop: 3,
                  marginLeft: -3.5,
                  width: 0,
                  height: 0,

                  borderTop: '4px solid transparent',
                  borderLeft: '4px solid transparent',
                  borderRight: '4px solid transparent',
                  borderBottom: `7px solid ${token.colorWarning}`,
                }}
              ></div>
            </BAIFlex>
          )} */}
          <BAISlider
            aria-label={t('comp:BAIDynamicUnitInputNumberWithSlider.Amount')}
            // antd's `Slider` filled its flex track; Astryx's sizes to its
            // CONTENT unless told otherwise, which collapsed the rail to a
            // few pixels and stacked the marks on top of each other. Caught by
            // the Storybook screenshot, not by any gate (the classic P10/P12
            // shape).
            width="100%"
            max={maxGiB?.number}
            step={step}
            // min={minGiB.number}  // DO NOT use min, because slider left should be 0

            // For the slider, when min value overs max value, it will not work.
            // In this case, hide all information and disabled the slider.
            // Most of case, it's not a good idea to set the different value to the control value,
            // but in this case, it's okay to hide all information and disabled the slider.
            value={isMinOversMaxValue ? 0 : (valueGiB?.number ?? 0)}
            disabled={isMinOversMaxValue}
            valueDisplay={isMinOversMaxValue ? 'none' : 'tooltip'}
            formatValue={(sliderValue = 0) =>
              sliderValue < 1
                ? `${formatNumber(sliderValue * 1024)} MiB`
                : `${formatNumber(sliderValue)} GiB`
            }
            onChange={(newNumValue: number) => {
              if (minGiB?.number && minGiB.number > newNumValue) {
                setValue(min);
              } else {
                setValue(
                  newNumValue < 1
                    ? `${newNumValue * 1024}m`
                    : `${newNumValue}g`,
                );
              }
            }}
            marks={filterOutInvalidMarks({
              ...(minGiB &&
                _.isNumber(minGiB?.number) && {
                  [minGiB.number]: {
                    // if 0, without unit
                    label:
                      minGiB.number === 0
                        ? minGiB.number
                        : minGiB.number >= 1
                          ? formatNumber(minGiB.number, { rounding: 'ceil' }) +
                            'g'
                          : formatNumber(minGiB.number * 1024, {
                              rounding: 'ceil',
                            }) + 'm',
                  },
                }),
              // extra: remaining mark code should be located before max mark code to prevent overlapping when it is same value
              ..._.omitBy(extraMarks, (_option, key) => {
                return _.isNumber(maxGiB?.number)
                  ? _.parseInt(key) > (maxGiB?.number as number)
                  : false;
              }),
              ...(maxGiB?.number && {
                [maxGiB.number]: {
                  label:
                    maxGiB.number === 0
                      ? maxGiB.number
                      : maxGiB.number >= 1
                        ? formatNumber(maxGiB.number, { rounding: 'floor' }) +
                          'g'
                        : formatNumber(maxGiB.number * 1024, {
                            rounding: 'floor',
                          }) + 'm',
                },
              }),
            })}
          />
        </BAIFlex>
      </BAIFlex>
    </BAIFlex>
  );
};

export default BAIDynamicUnitInputNumberWithSlider;
