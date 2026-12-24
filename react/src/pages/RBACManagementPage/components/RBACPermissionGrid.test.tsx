/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import RBACPermissionGrid from './RBACPermissionGrid';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The matrix keeps its identity across renders, as a Relay snapshot does.
const { tableRender, matrix } = vi.hoisted(() => ({
  tableRender: vi.fn(),
  matrix: {
    rbacPermissionMatrix: [
      {
        scopeType: 'DOMAIN',
        entities: ['agent', 'vfolder', 'session'].map((entityType) => ({
          entityType,
          actions: [{ requiredPermission: 'READ' }],
        })),
      },
    ],
  },
}));

vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useLazyLoadQuery: () => matrix,
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAITable: ({
    columns,
    dataSource,
  }: {
    columns: ReadonlyArray<{
      key: string;
      render: (value: unknown, row: unknown) => React.ReactNode;
    }>;
    dataSource: ReadonlyArray<{ entityType: string }>;
  }) => {
    tableRender();
    return (
      <ul>
        {dataSource.map((row) => (
          <li key={row.entityType}>
            <span>{row.entityType}</span>
            {columns.map((column) => (
              <div key={column.key}>{column.render(undefined, row)}</div>
            ))}
          </li>
        ))}
      </ul>
    );
  },
}));

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

// `t` keeps its identity across renders, as the real one does; a new function
// on each render would rebuild the columns.
const t = (key: string) => key;
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t }),
}));

const GRANTS: ReadonlyArray<never> = [];
const noop = () => {};
const save = async (): Promise<never[]> => [];

const renderGrid = (onSave = save) => {
  render(
    <RBACPermissionGrid
      scopeType="DOMAIN"
      grants={GRANTS}
      grantsVersion={0}
      fetchKey=""
      onRefresh={noop}
      onSave={onSave}
    />,
  );
  return screen.getByRole('textbox', { name: 'rbac.FilterByPermissionType' });
};

const type = (input: HTMLElement, value: string) =>
  fireEvent.change(input, { target: { value } });

describe('RBACPermissionGrid permission type filter', () => {
  beforeEach(() => {
    tableRender.mockClear();
  });

  it('shows typing at once and leaves the table alone until typing stops', async () => {
    const input = renderGrid();
    tableRender.mockClear();

    for (const value of ['v', 'vf', 'vfo']) {
      type(input, value);
      expect(input).toHaveValue(value);
    }

    expect(tableRender).not.toHaveBeenCalled();
    expect(screen.getByText('agent')).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.queryByText('agent')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('vfolder')).toBeInTheDocument();
    expect(tableRender).toHaveBeenCalledTimes(1);
  });

  it('brings every row back after the clear button empties the filter', async () => {
    const input = renderGrid();

    type(input, 'vfo');
    await waitFor(() =>
      expect(screen.queryByText('agent')).not.toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(input).toHaveValue('');
    expect(await screen.findByText('agent')).toBeInTheDocument();
    expect(screen.getByText('session')).toBeInTheDocument();
  });
});

describe('RBACPermissionGrid save', () => {
  it("shows the server's reason when the save is refused, not Relay's wrapper", async () => {
    renderGrid(() =>
      Promise.reject(
        Object.assign(
          new Error(
            'No data returned for operation `RolePresetPermissionTableAddMutation`, got error(s):\nThe preset is locked.\n\nSee the error `source` property for more information.',
          ),
          { source: { errors: [{ message: 'The preset is locked.' }] } },
        ),
      ),
    );

    fireEvent.click(
      screen.getAllByRole('checkbox', { name: /READ/, checked: false })[0],
    );
    fireEvent.click(await screen.findByRole('button', { name: /button.Save/ }));

    await waitFor(() =>
      expect(message.error).toHaveBeenCalledWith('The preset is locked.'),
    );
    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(1);
  });
});
