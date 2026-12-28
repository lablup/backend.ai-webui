/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * The number inputs inside a Form.Item are named by the item's label, not by
 * the generic "Select" (#10980).
 */
import { Form, FormItem } from '../form-engine';
import BAIDynamicStepInputNumber from './BAIDynamicStepInputNumber';
import BAIDynamicUnitInputNumber from './BAIDynamicUnitInputNumber';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('BAIDynamicUnitInputNumber accessible name', () => {
  it('names the group and the input by the Form.Item label', () => {
    render(
      <Form>
        <FormItem name="mem" label="Memory">
          <BAIDynamicUnitInputNumber placeholder="Amount" />
        </FormItem>
      </Form>,
    );
    // Browsers skip the empty `aria-labelledby` target; dom-testing-library
    // does not, so the group is checked by its attribute.
    expect(screen.getByRole('group')).toHaveAttribute('aria-label', 'Memory');
    expect(
      screen.getByRole('spinbutton', { name: 'Memory' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Memory Unit' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Select')).not.toBeInTheDocument();
  });

  it('takes the outer label through a noStyle Form.Item', () => {
    render(
      <Form>
        <FormItem label="Memory">
          <FormItem noStyle name="mem">
            <BAIDynamicUnitInputNumber />
          </FormItem>
        </FormItem>
      </Form>,
    );
    expect(
      screen.getByRole('spinbutton', { name: 'Memory' }),
    ).toBeInTheDocument();
  });

  it.each(['label', 'aria-label'])(
    'keeps an explicit %s over the Form.Item label',
    (prop) => {
      render(
        <Form>
          <FormItem name="shmem" label="Resources">
            <BAIDynamicUnitInputNumber {...{ [prop]: 'Shared Memory' }} />
          </FormItem>
        </Form>,
      );
      expect(
        screen.getByRole('spinbutton', { name: 'Shared Memory' }),
      ).toBeInTheDocument();
    },
  );

  it('names the clear button after the field', () => {
    render(
      <Form>
        <FormItem label="Memory">
          <BAIDynamicUnitInputNumber value="4g" hasClear />
        </FormItem>
      </Form>,
    );
    expect(
      screen.getByRole('button', { name: 'Clear Memory' }),
    ).toBeInTheDocument();
  });

  it('falls back to the placeholder outside a Form.Item', () => {
    render(<BAIDynamicUnitInputNumber placeholder="Amount" />);
    expect(
      screen.getByRole('spinbutton', { name: 'Amount' }),
    ).toBeInTheDocument();
  });
});

describe('BAIDynamicStepInputNumber accessible name', () => {
  // ui-common's StepNumberInput names both its group and its field, so the
  // input reads the label twice; assert the source of the name only.
  it('takes the Form.Item label over the placeholder', () => {
    render(
      <Form>
        <FormItem label="Accelerators">
          <BAIDynamicStepInputNumber
            placeholder="Amount"
            value={1}
            onChange={vi.fn()}
          />
        </FormItem>
      </Form>,
    );
    expect(
      screen.getByRole('group', { name: 'Accelerators' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('spinbutton', { name: /^Accelerators/ }),
    ).toBeInTheDocument();
  });
});
