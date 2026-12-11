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

  it('does not activate the control when the click ends a text selection', async () => {
    const onClick = vi.fn();
    render(
      <BAIField label="Permission" labelTooltip="What it allows" inputID="p">
        <input id="p" onClick={onClick} />
      </BAIField>,
    );
    const visibleLabel = screen
      .getAllByText('Permission')
      .find((el) => el.closest('[aria-hidden="true"]'))!;
    document.getSelection()!.selectAllChildren(visibleLabel);
    expect(document.getSelection()!.isCollapsed).toBe(false);
    visibleLabel.click();
    document.getSelection()!.removeAllRanges();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('puts root props on the element that holds the label row', () => {
    render(
      <BAIField
        label="Permission"
        labelTooltip="What it allows"
        inputID="p"
        data-testid="field-root"
        className="custom-root"
      >
        <input id="p" />
      </BAIField>,
    );
    const root = screen.getByTestId('field-root');
    expect(root).toHaveClass('custom-root');
    expect(root).toContainElement(
      screen.getByRole('button', { name: 'What it allows' }),
    );
    expect(root).toContainElement(screen.getByRole('textbox'));
  });

  it('keeps the help reachable when the label is hidden', () => {
    render(
      <BAIField
        label="Permission"
        labelTooltip="What it allows"
        inputID="p"
        isLabelHidden
      >
        <input id="p" />
      </BAIField>,
    );
    expect(
      screen.getByRole('button', { name: /Permission/ }),
    ).toBeInTheDocument();
  });

  it('exposes the description once to assistive technology', () => {
    render(
      <BAIField
        label="Permission"
        labelTooltip="What it allows"
        description="Applies to new shares"
        inputID="p"
      >
        <input id="p" />
      </BAIField>,
    );
    const copies = screen.getAllByText('Applies to new shares');
    expect(copies).toHaveLength(2);
    expect(
      copies.filter((el) => !el.closest('[aria-hidden="true"]')),
    ).toHaveLength(1);
  });

  it('still activates the control when text outside the label is selected', async () => {
    const onClick = vi.fn();
    render(
      <>
        <p>Other text</p>
        <BAIField label="Permission" labelTooltip="What it allows" inputID="p">
          <input id="p" onClick={onClick} />
        </BAIField>
      </>,
    );
    document.getSelection()!.selectAllChildren(screen.getByText('Other text'));
    screen
      .getAllByText('Permission')
      .find((el) => el.closest('[aria-hidden="true"]'))!
      .click();
    document.getSelection()!.removeAllRanges();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
