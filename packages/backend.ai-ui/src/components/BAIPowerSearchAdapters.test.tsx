/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import {
  BAIPowerSearchEditor,
  baiPowerSearchComponents,
  useRenderInputEditors,
  type FilterRenderInput,
} from './BAIPowerSearchAdapters';
import type { PowerSearchConfig } from '@lablup/ui-common/PowerSearch';
import { render, renderHook, screen } from '@testing-library/react';
import { every, values } from 'lodash-es';
import { describe, expect, it, vi } from 'vitest';

const editorFor = (renderInput: FilterRenderInput) => {
  const recordLabel = vi.fn();
  const { result } = renderHook(() =>
    useRenderInputEditors({
      recordLabel,
      resolveLabel: (_property, value) => value,
    }),
  );
  const operatorValue = result.current.operatorValueFor('owner', renderInput);
  if (!operatorValue) throw new Error('expected a custom operator value');
  return { Editor: operatorValue.Editor, recordLabel };
};

describe('useRenderInputEditors', () => {
  it('passes the staged value and disabled state to renderInput', () => {
    const renderInput = vi.fn<FilterRenderInput>(() => null);
    const { Editor } = editorFor(renderInput);

    render(<Editor onChange={vi.fn()} placeholder="" value="u-1" isDisabled />);

    expect(renderInput).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'u-1', isDisabled: true }),
    );
  });

  it('records the label and stages the value through onAddCondition', () => {
    const renderInput = vi.fn<FilterRenderInput>(() => null);
    const { Editor, recordLabel } = editorFor(renderInput);
    const onChange = vi.fn();

    render(<Editor onChange={onChange} placeholder="" value={null} />);
    renderInput.mock.calls[0][0].onAddCondition('u-2', 'bob');

    expect(recordLabel).toHaveBeenCalledWith('owner', 'u-2', 'bob');
    expect(onChange).toHaveBeenCalledWith('u-2');
  });
});

describe('BAIPowerSearchEditor', () => {
  const config: PowerSearchConfig = {
    name: 'test',
    fields: [
      {
        key: 'createdAt',
        label: 'Created At',
        operators: [
          { key: 'after', label: 'after', value: { type: 'date_absolute' } },
        ],
      },
    ],
  };

  it('wraps the Astryx editor in the class hook its stylesheet targets', () => {
    const { container } = render(
      <BAIPowerSearchEditor
        config={config}
        filter={{ field: 'createdAt', operator: 'after' }}
        mode="create"
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    const hook = container.querySelector('.bai-power-search-editor');
    expect(hook).not.toBeNull();
    // Astryx 0.7.11 labels two controls "Field"; every one sits inside the hook.
    const fields = screen.getAllByLabelText('Field');
    expect(fields.length).toBeGreaterThan(0);
    fields.forEach((field) => expect(hook).toContainElement(field));
  });

  it('registers that editor for every operator value type', () => {
    expect(
      every(
        values(baiPowerSearchComponents),
        (override) => override.Editor === BAIPowerSearchEditor,
      ),
    ).toBe(true);
  });
});
