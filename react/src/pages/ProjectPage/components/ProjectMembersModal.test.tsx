/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import ProjectMembersModal from './ProjectMembersModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

const { message } = vi.hoisted(() => ({
  message: { success: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message }) },
}));

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

// The picker has its own tests; here it only hands the form two user ids.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIScopedUserSelect: ({
    onChange,
  }: {
    onChange?: (value: Array<string>) => void;
  }) => (
    <button type="button" onClick={() => onChange?.(['bob', 'carol'])}>
      pick users
    </button>
  ),
}));

const user = (name: string) => ({
  id: `User:${name}`,
  entityId: name,
  email: `${name}@example.com`,
  username: name,
  fullName: null,
  role: 'USER',
});

const renderModal = ({
  type = 'GENERAL',
  joinable = ['bob', 'carol'],
}: { type?: string; joinable?: Array<string> } = {}) => {
  const environment = createMockEnvironment();
  let members = ['alice'];
  const mutations: Array<{ name: string; variables: any }> = [];
  const resolve = (operation: OperationDescriptor): any => {
    // A fresh function each time: the mock drops every queued copy it ran.
    environment.mock.queueOperationResolver((next) => resolve(next));
    const { name } = operation.request.node.params;
    const variables = operation.request.variables;
    if (name === 'ProjectMemberAddModalMutation') {
      mutations.push({ name, variables });
      const changedUserIds = variables.input.userIds.filter((id: string) =>
        joinable.includes(id),
      );
      members = [...members, ...changedUserIds];
      return { data: { joinProjectUsers: { changedUserIds } } };
    }
    if (name === 'ProjectMemberListLeaveMutation') {
      mutations.push({ name, variables });
      members = members.filter((m) => !variables.input.userIds.includes(m));
      return {
        data: {
          leaveProjectUsers: { changedUserIds: variables.input.userIds },
        },
      };
    }
    return {
      data: {
        project: { id: 'Project:p', type, domainId: 'domain' },
        scopedUsers: { totalCount: members.length, items: members.map(user) },
      },
    };
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <ProjectMembersModal
        open
        projectId="p"
        projectName="research"
        onCancel={vi.fn()}
      />
    </RelayEnvironmentProvider>,
  );
  return { mutations };
};

const addPickedUsers = async (u: ReturnType<typeof userEvent.setup>) => {
  await u.click(
    await screen.findByRole('button', { name: 'project.AddMembers' }),
  );
  await u.click(await screen.findByRole('button', { name: 'pick users' }));
  await u.click(screen.getByRole('button', { name: 'general.Add' }));
};

describe('ProjectMembersModal', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the added users in the list', async () => {
    const u = userEvent.setup();
    const { mutations } = renderModal();

    await addPickedUsers(u);

    expect(await screen.findByText('bob@example.com')).toBeInTheDocument();
    expect(screen.getByText('carol@example.com')).toBeInTheDocument();
    expect(mutations[0].variables).toEqual({
      id: 'p',
      input: { userIds: ['bob', 'carol'] },
    });
    expect(message.warning).not.toHaveBeenCalled();
  });

  it('warns about the users the server left unchanged', async () => {
    const u = userEvent.setup();
    renderModal({ joinable: ['bob'] });

    await addPickedUsers(u);

    expect(await screen.findByText('bob@example.com')).toBeInTheDocument();
    expect(screen.queryByText('carol@example.com')).not.toBeInTheDocument();
    expect(message.warning).toHaveBeenCalledWith('project.MembersNotChanged');
  });

  it('removes a member only after the confirmation', async () => {
    const u = userEvent.setup();
    const { mutations } = renderModal();
    const row = (await screen.findByText('alice@example.com')).closest('tr')!;

    await u.click(
      within(row).getByRole('button', { name: 'project.RemoveMember' }),
    );
    const confirm = (
      await screen.findByText('project.RemoveMemberDescription')
    ).closest<HTMLElement>('[role="dialog"]')!;
    expect(mutations).toHaveLength(0);

    await u.click(
      within(confirm).getByRole('button', { name: 'project.RemoveMember' }),
    );

    await waitFor(() =>
      expect(screen.queryByText('alice@example.com')).not.toBeInTheDocument(),
    );
    expect(mutations[0].variables).toEqual({
      id: 'p',
      input: { userIds: ['alice'] },
    });
  });

  it('turns adding off for a personal project', async () => {
    renderModal({ type: 'PERSONAL' });

    await screen.findByText('alice@example.com');

    expect(
      screen.getByRole('button', { name: 'project.AddMembers' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('turns removal off for the model store project', async () => {
    renderModal({ type: 'MODEL_STORE' });
    const u = userEvent.setup({ pointerEventsCheck: 0 });
    const row = (await screen.findByText('alice@example.com')).closest('tr')!;
    const remove = within(row).getByRole('button', {
      name: 'project.RemoveMember',
    });

    expect(remove).toHaveAttribute('aria-disabled', 'true');
    await u.click(remove);
    expect(
      screen.queryByText('project.RemoveMemberDescription'),
    ).not.toBeInTheDocument();
  });
});
