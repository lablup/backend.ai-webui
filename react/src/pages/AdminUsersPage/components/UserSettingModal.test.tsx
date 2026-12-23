/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { UserSettingModalTestQuery } from '../../../__generated__/UserSettingModalTestQuery.graphql';
import UserSettingModal from './UserSettingModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const viewer = vi.hoisted(() => ({ isSuperAdmin: false }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useIsSuperAdmin: () => viewer.isSuperAdmin,
}));
vi.mock('../../../hooks', () => ({
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
}));
vi.mock('../../../components/UserResourcePolicySelect', () => ({
  default: ({ onChange }: { onChange?: (value: string) => void }) => (
    <button type="button" onClick={() => onChange?.('other-policy-id')}>
      pick-policy
    </button>
  ),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIAdminProjectSelect: () => null,
}));

const EditHarness = () => {
  const { adminUsers } = useLazyLoadQuery<UserSettingModalTestQuery>(
    graphql`
      query UserSettingModalTestQuery {
        adminUsers(limit: 1) {
          items {
            ...UserSettingModalFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <UserSettingModal
      userSettingFrgmt={adminUsers.items[0]}
      open
      onRequestClose={vi.fn()}
    />
  );
};

const renderModal = (mode: 'create' | 'edit') => {
  const environment = createMockEnvironment();
  if (mode === 'edit') {
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        User: () => ({
          entityId: 'user-id',
          email: 'member@example.com',
          username: 'member',
          fullName: 'Member',
          description: null,
          role: 'USER',
          isActive: true,
          emailVerified: true,
          allowedClientIps: null,
          resourcePolicyId: 'policy-id',
        }),
        UserContainer: () => ({ uid: 1000, mainGid: 1000 }),
        ProjectConnection: () => ({ items: [] }),
      }),
    );
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        {mode === 'edit' ? (
          <EditHarness />
        ) : (
          <UserSettingModal open onRequestClose={vi.fn()} />
        )}
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const submittedInput = async (
  environment: ReturnType<typeof createMockEnvironment>,
) => {
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  return environment.mock.getMostRecentOperation().request.variables.input;
};

const superadminOnlyLabels = [
  'credential.Role',
  'resourcePolicy.ResourcePolicy',
  'credential.ContainerUID',
  'credential.ContainerGID',
];

const createUser = async () => {
  const user = userEvent.setup();
  await user.type(
    await screen.findByRole('textbox', { name: 'general.E-Mail' }),
    'new@example.com',
  );
  await user.type(
    screen.getByRole('textbox', { name: 'credential.UserName' }),
    'new-user',
  );
  await user.type(screen.getByLabelText('general.Password'), 'passw0rd!');
  await user.type(
    screen.getByLabelText('general.ConfirmPassword'),
    'passw0rd!',
  );
  await user.click(screen.getByRole('button', { name: 'button.Create' }));
};

const renameUser = async () => {
  const user = userEvent.setup();
  const fullName = await screen.findByRole('textbox', {
    name: 'credential.FullName',
  });
  await user.clear(fullName);
  await user.type(fullName, 'Renamed');
  await user.click(screen.getByRole('button', { name: 'button.Save' }));
};

describe('UserSettingModal', () => {
  it('shows a domain admin no superadmin field and says why', async () => {
    viewer.isSuperAdmin = false;
    renderModal('create');

    expect(
      await screen.findByText('credential.OnlySuperadminChangesPolicyAndRole'),
    ).toBeInTheDocument();
    superadminOnlyLabels.forEach((label) =>
      expect(screen.queryByText(label)).not.toBeInTheDocument(),
    );
  });

  it('shows a superadmin every field and no note', async () => {
    viewer.isSuperAdmin = true;
    renderModal('create');

    expect((await screen.findAllByText('credential.Role')).length).toBeTruthy();
    superadminOnlyLabels.forEach((label) =>
      expect(screen.getAllByText(label).length).toBeTruthy(),
    );
    expect(
      screen.queryByText('credential.OnlySuperadminChangesPolicyAndRole'),
    ).not.toBeInTheDocument();
  });

  it('creates a user of the current domain without the fields a domain admin cannot set', async () => {
    viewer.isSuperAdmin = false;
    const environment = renderModal('create');
    await createUser();

    const input = await submittedInput(environment);
    expect(input).toMatchObject({ domainId: 'domain-id', role: 'USER' });
    expect(input).not.toHaveProperty('resourcePolicyId');
    expect(input).not.toHaveProperty('containerUid');
    expect(input).not.toHaveProperty('containerMainGid');
  });

  it('keeps the superadmin create input', async () => {
    viewer.isSuperAdmin = true;
    const environment = renderModal('create');
    await createUser();

    expect(await submittedInput(environment)).toMatchObject({
      role: 'USER',
      resourcePolicyId: null,
      containerUid: null,
      containerMainGid: null,
    });
  });

  it('sends only what a domain admin changed, leaving the hidden values alone', async () => {
    viewer.isSuperAdmin = false;
    const environment = renderModal('edit');
    await renameUser();

    expect(await submittedInput(environment)).toEqual({ fullName: 'Renamed' });
  });

  it('sends the policy and the container UID a superadmin changed', async () => {
    viewer.isSuperAdmin = true;
    const environment = renderModal('edit');
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: 'pick-policy' }),
    );
    const uid = screen.getByRole('spinbutton', {
      name: 'credential.ContainerUID',
    });
    await user.clear(uid);
    await user.type(uid, '2000');
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    expect(await submittedInput(environment)).toEqual({
      resourcePolicyId: 'other-policy-id',
      containerUid: 2000,
    });
  });
});
