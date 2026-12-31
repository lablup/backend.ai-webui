/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIMultiSelector from './BAIMultiSelector';
import BAISelect from './BAISelect';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const options = [
  { value: 'interactive', label: 'Interactive' },
  { value: 'batch', label: 'Batch' },
  { value: 'inference', label: 'Inference' },
  { value: 'system', label: 'System' },
  { value: 'training', label: 'Training' },
];
const allValues = options.map((option) => option.value);
const allLabels = 'Interactive, Batch, Inference, System, Training';

// The trigger is a combobox, or a button when the listbox has a search box.
const hoverTrigger = async (name: string) => {
  const trigger =
    screen.queryAllByRole('combobox', { name })[0] ??
    screen.getAllByRole('button', { name: new RegExp(name) })[0];
  fireEvent.pointerEnter(trigger);
  fireEvent.mouseEnter(trigger);
  // The tooltip opens on a move over the trigger, not on arrival alone.
  fireEvent.mouseMove(trigger, { movementX: 1 });
  // The first tooltip on a page loads its layer on demand.
  await act(async () => {
    await vi.dynamicImportSettled();
    await vi.runAllTimersAsync();
  });
};

describe('multi-select trigger tooltip (#10951)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('BAIMultiSelector shows no tooltip unless showSelectedOptionsTooltip is passed', async () => {
    const { unmount } = render(
      <BAIMultiSelector
        aria-label="Session types"
        options={options}
        value={allValues}
      />,
    );
    await hoverTrigger('Session types');
    expect(screen.queryByRole('tooltip')).toBeNull();
    unmount();

    render(
      <BAIMultiSelector
        aria-label="Session types"
        showSelectedOptionsTooltip
        options={options}
        value={allValues}
      />,
    );
    await hoverTrigger('Session types');
    expect(screen.getByRole('tooltip')).toHaveTextContent(allLabels);
  });

  it('BAISelect mode="multiple" passes showSelectedOptionsTooltip through', async () => {
    const { unmount } = render(
      <BAISelect
        mode="multiple"
        aria-label="Session types"
        options={options}
        value={allValues}
      />,
    );
    await hoverTrigger('Session types');
    expect(screen.queryByRole('tooltip')).toBeNull();
    unmount();

    render(
      <BAISelect
        mode="multiple"
        aria-label="Session types"
        showSelectedOptionsTooltip
        options={options}
        value={allValues}
      />,
    );
    await hoverTrigger('Session types');
    expect(screen.getByRole('tooltip')).toHaveTextContent(allLabels);
  });
});
