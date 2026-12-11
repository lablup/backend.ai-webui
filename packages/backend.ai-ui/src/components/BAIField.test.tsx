/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIField from './BAIField';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('BAIField', () => {
  it('names the control once and shows the question icon for labelTooltip', () => {
    render(
      <BAIField label="Permission" labelTooltip="What it allows" inputID="p">
        <input id="p" />
      </BAIField>,
    );
    expect(
      screen.getByRole('textbox', { name: 'Permission' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'What it allows' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /About/ }),
    ).not.toBeInTheDocument();
  });

  it('forwards a click on the visible label to the control', async () => {
    const onClick = vi.fn();
    render(
      <BAIField label="Permission" labelTooltip="What it allows" inputID="p">
        <input id="p" onClick={onClick} />
      </BAIField>,
    );
    const visibleLabel = screen
      .getAllByText('Permission')
      .find((el) => el.closest('[aria-hidden="true"]'));
    await userEvent.click(visibleLabel!);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
