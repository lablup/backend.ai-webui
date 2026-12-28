/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIDynamicUnitInputNumberWithSlider from './BAIDynamicUnitInputNumberWithSlider';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// jsdom measures no widths, so these pin the minimums the line break comes from.
const columns = (value: string, hideSlider?: boolean) => {
  const { container } = render(
    <BAIDynamicUnitInputNumberWithSlider
      value={value}
      hideSlider={hideSlider}
    />,
  );
  const [input, slider] = Array.from(
    container.firstElementChild!.children,
  ) as HTMLElement[];
  return [input.style.minWidth, slider.style.minWidth];
};

describe('BAIDynamicUnitInputNumberWithSlider — column widths', () => {
  it('keeps the default minimums for a short number', () => {
    expect(columns('4g')).toEqual(['190px', '100px']);
  });

  it('widens both minimums for a long number, in the 2:3 of the columns', () => {
    expect(columns('1027.1072387695312m')).toEqual([
      'min(242px, 100%)',
      'min(363px, 100%)',
    ]);
  });

  it('scales the minimum with the length of the number', () => {
    expect(columns('1027.1072387m')[0]).toBe('min(203px, 100%)');
  });

  it('keeps the minimums while the slider is pressed', () => {
    const { container, rerender } = render(
      <BAIDynamicUnitInputNumberWithSlider value="1027.1072387695312m" />,
    );
    const [input, slider] = Array.from(
      container.firstElementChild!.children,
    ) as HTMLElement[];

    fireEvent.pointerDown(slider);
    rerender(<BAIDynamicUnitInputNumberWithSlider value="16g" />);
    expect(input.style.minWidth).toBe('min(242px, 100%)');

    fireEvent.pointerUp(window);
    expect(input.style.minWidth).toBe('190px');
  });

  it('leaves a hidden slider without a minimum', () => {
    expect(columns('1027.1072387695312m', true)[1]).toBe('0px');
  });
});
