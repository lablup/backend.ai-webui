/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import enResource from '../../../../../resources/i18n/en.json';
import RBACPermissionGrid from './RBACPermissionGrid';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { matrix } = vi.hoisted(() => ({
  matrix: {
    permissionMatrix: {
      items: [
        'ingress',
        'ingress_gateway',
        'ingress_gateway_group',
        'session',
      ].map((entityType) => ({
        scopeType: 'project',
        entityType,
        permissions: ['CREATE', 'READ', 'UPDATE', 'SOFT_DELETE', 'HARD_DELETE'],
      })),
    },
  },
}));

vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useLazyLoadQuery: () => matrix,
}));

const t = (key: string, options?: { defaultValue?: string }) => {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      enResource,
    );
  return typeof value === 'string' ? value : (options?.defaultValue ?? key);
};
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t }),
}));

const noop = () => {};
const DESCRIPTION = enResource.rbac.IngressPermissionDescription;
const TYPE_LABELS = [
  'Ingress (app access)',
  'Ingress Gateway',
  'Ingress Gateway Group',
];

const renderGrid = (
  grantedBits: ReadonlyArray<string> = [],
  onSave = vi.fn(async () => []),
) => {
  render(
    <RBACPermissionGrid
      scopeType="project"
      grants={grantedBits.map((permission) => ({
        id: permission,
        entityType: 'ingress',
        permission,
      }))}
      grantsVersion={0}
      fetchKey=""
      onRefresh={noop}
      onSave={onSave}
    />,
  );
  return onSave;
};

const rowOf = (label: string) =>
  screen.getByText(label, { exact: true }).closest('tr') as HTMLElement;
const checkbox = (row: HTMLElement, bit: string) =>
  within(row).getByRole('checkbox', { name: bit });

describe('RBACPermissionGrid ingress permissions', () => {
  it('names the three ingress types apart and describes only the app one', () => {
    renderGrid();

    TYPE_LABELS.forEach((label) => expect(rowOf(label)).toBeInTheDocument());
    expect(screen.getAllByText(DESCRIPTION)).toHaveLength(1);
    expect(rowOf('Ingress (app access)')).toHaveTextContent(DESCRIPTION);
    expect(screen.getByText(DESCRIPTION)).toHaveStyle({
      whiteSpace: 'normal',
    });
  });

  it('checks the granted read and update cells and has no use bit', () => {
    renderGrid(['READ', 'UPDATE']);
    const row = rowOf('Ingress (app access)');

    expect(checkbox(row, 'Read')).toBeChecked();
    expect(checkbox(row, 'Update')).toBeChecked();
    expect(checkbox(row, 'Create')).not.toBeChecked();
    expect(within(row).getAllByRole('checkbox')).toHaveLength(5);
    expect(
      within(row).queryByRole('checkbox', { name: /^use$/i }),
    ).not.toBeInTheDocument();
  });

  it('saves only the two bits that were picked', async () => {
    const onSave = renderGrid();
    const row = rowOf('Ingress (app access)');

    fireEvent.click(checkbox(row, 'Read'));
    fireEvent.click(checkbox(row, 'Update'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        toGrant: [
          { entityType: 'ingress', bit: 'READ' },
          { entityType: 'ingress', bit: 'UPDATE' },
        ],
        toRevoke: [],
      }),
    );
  });

  it('keeps the three ingress rows when filtered by name', async () => {
    renderGrid();

    fireEvent.change(
      screen.getByRole('textbox', {
        name: enResource.rbac.FilterByPermissionType,
      }),
      { target: { value: 'ingress' } },
    );

    await waitFor(() =>
      expect(screen.queryByText('Session')).not.toBeInTheDocument(),
    );
    TYPE_LABELS.forEach((label) => expect(rowOf(label)).toBeInTheDocument());
  });
});
