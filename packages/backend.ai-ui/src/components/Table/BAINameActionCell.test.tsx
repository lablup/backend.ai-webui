/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 FR-3722: `disabled` is `boolean | { reason }`, so a row action carries its
 reason inside the flag that disables it — the two cannot drift apart, and a
 silent disable is only reachable by writing `true` on purpose.
*/
import { buildBaiCustomTokens } from '../../theme/baiCustomTokens';
import BAINameActionCell from './BAINameActionCell';
import type { BAINameActionCellAction } from './BAINameActionCell';
import { Theme, defineTheme } from '@lablup/ui-common/theme';
import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

// jsdom reports every element as 0px wide, which would collapse each action
// into the overflow menu. Give the container room so the visible-button path
// is the one under test; the menu path gets its own case below.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    value: 800,
  });
});

const testTheme = defineTheme({
  name: 'bai-nac-test',
  tokens: {
    ...buildBaiCustomTokens({ info: { light: '#028DF2', dark: '#028DF2' } }),
  },
});

const renderWithTheme = (ui: ReactElement) =>
  render(
    <Theme theme={testTheme} mode="light">
      {ui}
    </Theme>,
  );

const renderAction = (action: Partial<BAINameActionCellAction>) =>
  renderWithTheme(
    <BAINameActionCell
      title="row-name"
      showActions="always"
      actions={[{ key: 'act', title: 'Act', ...action }]}
    />,
  );

const actionButton = () => screen.getByRole('button', { name: /Act/ });

describe('BAINameActionCell — disabled carries its reason (FR-3722)', () => {
  it('a reason disables the action and becomes its tooltip', async () => {
    const onClick = vi.fn();
    renderAction({ disabled: { reason: 'Deployment is stopped' }, onClick });

    const button = actionButton();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Deployment is stopped')).toBeInTheDocument();

    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('no reason and no flag leaves the action enabled and clickable', async () => {
    const onClick = vi.fn();
    renderAction({ onClick });

    const button = actionButton();
    expect(button).not.toHaveAttribute('aria-disabled');

    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('a bare true disables without a reason and keeps the title as tooltip', async () => {
    const onClick = vi.fn();
    renderAction({ disabled: true, onClick });

    const button = actionButton();
    // The action title is still the tooltip, and Astryx keeps a
    // tooltip-carrying disabled button focusable via `aria-disabled`.
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disabled={false} leaves the action enabled', async () => {
    const onClick = vi.fn();
    renderAction({ disabled: false, onClick });

    const button = actionButton();
    expect(button).not.toHaveAttribute('aria-disabled');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('a disabled action skips its popConfirm', async () => {
    const onConfirm = vi.fn();
    renderAction({
      disabled: { reason: 'Not allowed' },
      popConfirm: { title: 'Sure?', onConfirm },
    });

    await userEvent.click(actionButton(), { pointerEventsCheck: 0 });
    expect(screen.queryByText('Sure?')).not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('the overflow-menu row keeps its label plain, disables it and shows the reason on hover', async () => {
    renderAction({
      showInMenu: 'always',
      disabled: { reason: 'Not allowed' },
    });

    const item = screen.getByText('Act');
    expect(item.closest('[aria-disabled="true"],[disabled]')).not.toBeNull();
    expect(screen.queryByText(/Act — /)).not.toBeInTheDocument();

    await userEvent.hover(item, { pointerEventsCheck: 0 });
    expect(await screen.findByText('Not allowed')).toBeInTheDocument();
  });
});

describe('BAINameActionCell — the overflow row keeps its action colour (FR-3721)', () => {
  const menuRow = () => screen.getByText('Act').closest('[role="menuitem"]');
  const menuIcon = () =>
    screen.getByTestId('act-icon').closest('.uic-name-action-cell__menu-icon');

  it('a danger action stays destructive once it overflows into the menu', () => {
    renderAction({
      showInMenu: 'always',
      type: 'danger',
      icon: <span data-testid="act-icon" />,
    });

    expect(menuRow()).toHaveAttribute('data-variant', 'destructive');
    // Astryx tints the whole destructive row, icon included.
    expect(menuIcon()).not.toBeNull();
    expect(menuIcon()).not.toHaveClass('uic-name-action-cell__menu-icon--info');
  });

  it('a default action carries the info tint on its menu icon', () => {
    renderAction({
      showInMenu: 'always',
      icon: <span data-testid="act-icon" />,
    });

    expect(menuRow()).not.toHaveAttribute('data-variant', 'destructive');
    expect(menuIcon()).toHaveClass('uic-name-action-cell__menu-icon--info');
  });
});

describe('BAINameActionCell — popConfirm', () => {
  const popConfirm = {
    title: 'Deactivate this key?',
    description: 'user@example.com',
    okText: 'Deactivate',
    okButtonProps: { danger: true },
  };

  it('asks in a popover on the button, and confirms or cancels', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onClick = vi.fn();
    renderAction({
      onClick,
      popConfirm: { ...popConfirm, onConfirm, onCancel },
    });

    await userEvent.click(screen.getByTestId('bai-name-action-act'));
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId('bai-name-action-act'));
    await userEvent.click(screen.getByRole('button', { name: 'Deactivate' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('asks in a dialog from the more menu, with the same copy', async () => {
    const onConfirm = vi.fn();
    renderAction({
      showInMenu: 'always',
      popConfirm: { ...popConfirm, onConfirm },
    });

    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Act' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Deactivate this key?',
    });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Deactivate' }),
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders a node title and description in the popover and the dialog', async () => {
    const nodes = {
      ...popConfirm,
      title: (
        <>
          Deactivate <b>this key</b>?
        </>
      ),
      description: <code>user@example.com</code>,
    };
    const { unmount } = renderAction({ popConfirm: nodes });
    await userEvent.click(screen.getByTestId('bai-name-action-act'));
    const popover = screen.getByRole('dialog', { name: 'Act' });
    expect(within(popover).getByText('this key').tagName).toBe('B');
    expect(within(popover).getByText('user@example.com').tagName).toBe('CODE');
    unmount();

    renderAction({ showInMenu: 'always', popConfirm: nodes });
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Act' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Deactivate this key?',
    });
    expect(dialog).toHaveAccessibleDescription('user@example.com');
    expect(within(dialog).getByText('user@example.com').tagName).toBe('CODE');
  });

  it('names a question without a title after the action', async () => {
    renderAction({ popConfirm: { okText: 'Deactivate' } });
    await userEvent.click(screen.getByTestId('bai-name-action-act'));
    expect(
      within(screen.getByRole('dialog', { name: 'Act' })).getByRole('button', {
        name: 'Deactivate',
      }),
    ).toBeInTheDocument();
  });
});

it('marks the action area for custom.css and the e2e specs', () => {
  renderAction({});
  expect(
    actionButton().closest('.bai-name-action-cell-actions'),
  ).not.toBeNull();
});

/**
 FR-3926: the cell reserves a slice of its width for the title before any
 action may claim space. The default suits a short identifier; a long one — a
 file name — raises it, and the actions that no longer fit fold into the more
 menu instead of squeezing the title away entirely.
*/
describe('BAINameActionCell — minTitleWidth reserves width for the title', () => {
  const NARROW_CELL_WIDTH = 200;

  const renderTwoActions = (
    minTitleWidth?: number,
    showActions: 'hover' | 'always' = 'always',
  ) =>
    render(
      <BAINameActionCell
        title="a-very-long-file-name.tar.gz"
        showActions={showActions}
        minTitleWidth={minTitleWidth}
        actions={[
          { key: 'download', title: 'Download' },
          { key: 'delete', title: 'Delete' },
        ]}
      />,
    );

  const setCellWidth = (value: number) =>
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      value,
    });

  beforeEach(() => setCellWidth(NARROW_CELL_WIDTH));
  afterEach(() => setCellWidth(800));

  it('keeps both actions visible at the default reserve', () => {
    renderTwoActions();

    expect(
      screen.getByRole('button', { name: /Download/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete/ })).toBeInTheDocument();
  });

  it('folds them into the more menu once the reserve no longer fits them', () => {
    renderTwoActions(NARROW_CELL_WIDTH);

    expect(screen.queryByRole('button', { name: /Download/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
    // Both are still reachable — the more button is what the cell keeps.
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('folds them in hover mode too, where the reserved width costs the title at rest (#10371)', () => {
    renderTwoActions(NARROW_CELL_WIDTH, 'hover');

    expect(screen.queryByRole('button', { name: /Download/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  const editLabels = {
    key: 'edit-labels',
    title: 'Edit labels',
    icon: <span data-testid="edit-labels-icon" />,
  };

  it.each([
    ['always', NARROW_CELL_WIDTH],
    ['hover', NARROW_CELL_WIDTH],
    // Leaves a few px for actions, so the fit loop rather than the early return decides.
    ['always', NARROW_CELL_WIDTH - 20],
  ] as const)(
    'keeps a single icon action as its own button instead of a More button of the same width (showActions=%s, minTitleWidth=%i)',
    (showActions, minTitleWidth) => {
      render(
        <BAINameActionCell
          title="label-a, label-b"
          showActions={showActions}
          minTitleWidth={minTitleWidth}
          actions={[editLabels]}
        />,
      );

      expect(
        screen.getByRole('button', { name: /Edit labels/ }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('button')).toHaveLength(1);
    },
  );

  it('still folds a lone icon-less action, which renders as a wider text button', () => {
    render(
      <BAINameActionCell
        title="label-a, label-b"
        showActions="always"
        minTitleWidth={NARROW_CELL_WIDTH}
        actions={[{ key: 'edit', title: 'Edit' }]}
      />,
    );

    expect(screen.queryByRole('button', { name: /^Edit$/ })).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('re-measures when the menu-only action that justified the fold goes away', () => {
    const cell = (actions: BAINameActionCellAction[]) => (
      <BAINameActionCell
        title="label-a, label-b"
        showActions="always"
        minTitleWidth={NARROW_CELL_WIDTH}
        actions={actions}
      />
    );
    const { rerender } = render(
      cell([
        editLabels,
        { key: 'delete', title: 'Delete', showInMenu: 'always' },
      ]),
    );
    expect(screen.queryByRole('button', { name: /Edit labels/ })).toBeNull();

    rerender(cell([editLabels]));
    expect(
      screen.getByRole('button', { name: /Edit labels/ }),
    ).toBeInTheDocument();
  });

  it('still folds a single action when a menu-only action already shows the More button', () => {
    render(
      <BAINameActionCell
        title="a-very-long-file-name.tar.gz"
        showActions="always"
        minTitleWidth={NARROW_CELL_WIDTH}
        actions={[
          { ...editLabels, key: 'download', title: 'Download' },
          { key: 'delete', title: 'Delete', showInMenu: 'always' },
        ]}
      />,
    );

    expect(screen.queryByRole('button', { name: /Download/ })).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});

describe('BAINameActionCell — async action in the more menu (#12566)', () => {
  it('shows loading on the More button until the action settles', async () => {
    let finish = () => {};
    renderAction({
      showInMenu: 'always',
      action: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });
    const more = screen.getByRole('button', { name: /MoreActions|More/ });

    await userEvent.click(more);
    await userEvent.click(screen.getByText('Act'));
    expect(more).toHaveAttribute('aria-busy', 'true');

    finish();
    await waitFor(() => expect(more).not.toHaveAttribute('aria-busy', 'true'));
  });
});
