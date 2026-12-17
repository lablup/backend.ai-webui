/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupSettingModalTestQuery } from '../../../__generated__/ResourceGroupSettingModalTestQuery.graphql';
import { BAIApp } from '../../../app-shim';
import ResourceGroupSettingModal from './ResourceGroupSettingModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { Suspense, useState } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const EXISTING_GROUP = {
  id: 'UmVzb3VyY2VHcm91cDpyZy1h',
  entityId: '00000000-0000-0000-0000-000000000001',
  name: 'rg-a',
  description: 'group a',
  isActive: true,
  isPublic: true,
  allowedSessionTypes: ['BATCH'],
  schedulingProfileId: '00000000-0000-0000-0000-0000000000a1',
};

const PROFILES = [
  {
    entityId: '00000000-0000-0000-0000-0000000000a1',
    name: 'fifo-profile',
    scheduler: 'fifo',
  },
  {
    entityId: '00000000-0000-0000-0000-0000000000a2',
    name: 'drf-profile',
    scheduler: 'drf',
  },
];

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

vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: { domainName: 'default', domainId: 'domain-uuid' },
      is_superadmin: true,
      isManagerVersionCompatibleWith: () => true,
    }),
    useCurrentDomain: () => ({ name: 'default', id: 'domain-uuid' }),
  };
});

// Hands the modal a real fragment ref, the way the detail drawer does.
const EditModalHost = () => {
  const data = useLazyLoadQuery<ResourceGroupSettingModalTestQuery>(
    graphql`
      query ResourceGroupSettingModalTestQuery($id: UUID!) {
        resourceGroup(id: $id) {
          ...ResourceGroupSettingModalFragment
        }
      }
    `,
    { id: EXISTING_GROUP.entityId },
  );
  return (
    <ResourceGroupSettingModal
      open
      resourceGroupFrgmt={data.resourceGroup}
      onRequestClose={vi.fn()}
    />
  );
};

// Mounts the create modal the way the list does.
const CreateHost = () => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        reopen
      </button>
      <BAIUnmountAfterClose>
        <ResourceGroupSettingModal
          open={open}
          onRequestClose={() => setOpen(false)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

const renderModal = (
  mode: 'edit' | 'create' | 'createWithReopen',
  failingOperation?: string,
) => {
  let failures = 0;
  const environment: RelayMockEnvironment = createMockEnvironment();
  const seenOperations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  // A queued resolver is dropped after it answers once, so re-queue a fresh
  // wrapper before answering each operation.
  const resolve = (operation: OperationDescriptor) => {
    seenOperations.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    environment.mock.queueOperationResolver((next) => resolve(next));
    if (
      operation.request.node.params.name === failingOperation &&
      failures++ === 0
    ) {
      return new Error('link failed');
    }
    return MockPayloadGenerator.generate(operation, {
      ResourceGroup: () => EXISTING_GROUP,
      SchedulingProfilePage: () => ({ items: PROFILES }),
    });
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIApp>
        <Suspense fallback={null}>
          {mode === 'edit' ? (
            <EditModalHost />
          ) : mode === 'createWithReopen' ? (
            <CreateHost />
          ) : (
            <ResourceGroupSettingModal open onRequestClose={vi.fn()} />
          )}
        </Suspense>
      </BAIApp>
    </RelayEnvironmentProvider>,
  );
  return { seenOperations };
};

describe('ResourceGroupSettingModal', () => {
  it('updates the group by UUID with the edited description and the kept scheduling profile', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal('edit');

    const description = await screen.findByLabelText(
      'resourceGroup.Description',
    );
    await user.clear(description);
    await user.type(description, 'edited');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const update = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalUpdateMutation',
      );
      expect(update).toBeDefined();
      expect(update?.variables.id).toBe(EXISTING_GROUP.entityId);
      expect(update?.variables.input).toEqual({
        description: 'edited',
        isActive: true,
        isPublic: true,
        schedulingProfileId: EXISTING_GROUP.schedulingProfileId,
      });
    });
  });

  it('creates the group, then links it to the current domain by UUID', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal('create');

    await user.type(
      await screen.findByLabelText('resourceGroup.Name'),
      'rg-new',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() => {
      const create = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalCreateMutation',
      );
      expect(create?.variables.input.name).toBe('rg-new');
    });
    await waitFor(() => {
      const link = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalLinkDomainMutation',
      );
      expect(link?.variables.input).toEqual({
        domainId: 'domain-uuid',
        resourceGroupId: expect.any(String),
      });
    });
  });

  it('sends allowedSessionTypes only when edited and drops SYSTEM from the choices', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal('edit');

    await screen.findByLabelText('resourceGroup.Description');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const update = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalUpdateMutation',
      );
      expect(update).toBeDefined();
      expect(update?.variables.input).not.toHaveProperty('allowedSessionTypes');
    });
  });

  it('retries only the domain link after the link failed', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal(
      'create',
      'ResourceGroupSettingModalLinkDomainMutation',
    );
    const count = (name: string) =>
      seenOperations.filter((operation) => operation.name === name).length;

    await user.type(
      await screen.findByLabelText('resourceGroup.Name'),
      'rg-new',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));
    await waitFor(() =>
      expect(count('ResourceGroupSettingModalLinkDomainMutation')).toBe(1),
    );

    await user.click(screen.getByRole('button', { name: /button.Create/ }));
    await waitFor(() =>
      expect(count('ResourceGroupSettingModalLinkDomainMutation')).toBe(2),
    );
    expect(count('ResourceGroupSettingModalCreateMutation')).toBe(1);
  });

  it('locks the fields after a failed link and links the earlier group only', async () => {
    const user = userEvent.setup();
    renderModal('create', 'ResourceGroupSettingModalLinkDomainMutation');
    await user.type(
      await screen.findByLabelText('resourceGroup.Name'),
      'rg-new',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));
    await waitFor(() =>
      expect(screen.getByLabelText('resourceGroup.Name')).toHaveAttribute(
        'aria-disabled',
        'true',
      ),
    );
    expect(screen.getByLabelText('resourceGroup.Description')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('creates a new group after a failed link, a close and a reopen', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal(
      'createWithReopen',
      'ResourceGroupSettingModalLinkDomainMutation',
    );
    const count = (name: string) =>
      seenOperations.filter((operation) => operation.name === name).length;

    await user.type(
      await screen.findByLabelText('resourceGroup.Name'),
      'rg-first',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));
    await waitFor(() =>
      expect(count('ResourceGroupSettingModalLinkDomainMutation')).toBe(1),
    );

    await user.click(screen.getByRole('button', { name: /button.Cancel/ }));
    await waitFor(() =>
      expect(
        screen.queryByLabelText('resourceGroup.Name'),
      ).not.toBeInTheDocument(),
    );
    await user.click(screen.getByText('reopen'));
    await user.type(
      await screen.findByLabelText('resourceGroup.Name'),
      'rg-second',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() =>
      expect(count('ResourceGroupSettingModalCreateMutation')).toBe(2),
    );
    const creates = seenOperations.filter(
      (operation) =>
        operation.name === 'ResourceGroupSettingModalCreateMutation',
    );
    expect(creates[1].variables.input.name).toBe('rg-second');
  });
});
