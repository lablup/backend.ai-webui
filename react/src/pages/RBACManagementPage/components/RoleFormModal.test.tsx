/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { RoleFormModalPermissionMatrixQuery } from '../../../__generated__/RoleFormModalPermissionMatrixQuery.graphql';
import type { RoleFormModalTestQuery } from '../../../__generated__/RoleFormModalTestQuery.graphql';
import RoleFormModal, { RoleFormPermissionMatrixQuery } from './RoleFormModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  loadQuery,
  type PreloadedQuery,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
}));

const Harness: React.FC<{
  queryRef: PreloadedQuery<RoleFormModalPermissionMatrixQuery>;
  onRequestClose: (success: boolean) => void;
}> = ({ queryRef, onRequestClose }) => {
  const { adminRole } = useLazyLoadQuery<RoleFormModalTestQuery>(
    graphql`
      query RoleFormModalTestQuery @relay_test_operation {
        adminRole(id: "00000000-0000-0000-0000-000000000000") {
          ...RoleFormModalFragment
        }
      }
    `,
    {},
  );
  return (
    <RoleFormModal
      open
      queryRef={queryRef}
      roleNodeFrgmt={adminRole}
      onRequestClose={onRequestClose}
    />
  );
};

describe('RoleFormModal save (#11799)', () => {
  it('cannot be cancelled during a save, so a duplicate name reaches the field', async () => {
    const environment = createMockEnvironment();
    const user = userEvent.setup();
    const onRequestClose = vi.fn();
    const queryRef = loadQuery<RoleFormModalPermissionMatrixQuery>(
      environment,
      RoleFormPermissionMatrixQuery,
      {},
    );
    environment.mock.resolveMostRecentOperation({
      data: { rbacPermissionMatrix: [] },
    });
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Role: () => ({ name: 'viewer', description: null, autoAssign: false }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness queryRef={queryRef} onRequestClose={onRequestClose} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    const name = await screen.findByRole('textbox', { name: 'rbac.RoleName' });
    await user.clear(name);
    await user.type(name, 'taken');
    await user.click(screen.getByRole('button', { name: 'OK' }));
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    await user.keyboard('{Escape}');
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () =>
      environment.mock.rejectMostRecentOperation(
        new Error('Role already exists'),
      ),
    );
    expect(
      await screen.findByText('rbac.DuplicateRoleName'),
    ).toBeInTheDocument();
    expect(name).toHaveDisplayValue('taken');
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
