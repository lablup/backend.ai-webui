/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupSettingModalTestQuery } from '../../../__generated__/ResourceGroupSettingModalTestQuery.graphql';
import { BAIAppProvider } from '../../../app-shim';
import type { SFTPProxyMapState } from '../../../hooks/useSFTPResourceGroups';
import ResourceGroupSettingModal from './ResourceGroupSettingModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

// The manager replaces the whole scheduler_opts value on modify, so the save
// handler must merge the form's fields over the stored one. The stored value
// here carries keys the form does not show and explicit 0s.
const STORED_SCHEDULER_OPTS = {
  allowed_session_types: ['batch'],
  pending_timeout: 0,
  agent_selection_strategy: 'dispersed',
  agent_selector_config: { site: 'a' },
  enforce_spreading_endpoint_replica: true,
  config: { num_retries_to_skip: 0, extra_key: 'keep-me' },
};

const EXISTING_GROUP = {
  name: 'rg-a',
  description: 'group a',
  is_active: true,
  is_public: true,
  wsproxy_addr: null,
  scheduler: 'fifo',
  scheduler_opts: JSON.stringify(STORED_SCHEDULER_OPTS),
};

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

const testState = vi.hoisted(() => ({ isSuperadmin: false }));
const applyGroupProxyDelta = vi.hoisted(() => vi.fn());

vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: { domainName: 'default' },
      is_superadmin: testState.isSuperadmin,
      isManagerVersionCompatibleWith: () => true,
    }),
    useCurrentDomainValue: () => ({ name: 'default' }),
  };
});

vi.mock('../../../hooks/useSFTPResourceGroups', async (importOriginal) => {
  const originalModule =
    await importOriginal<
      typeof import('../../../hooks/useSFTPResourceGroups')
    >();
  return {
    ...originalModule,
    useSFTPResourceGroups: () => ({ applyGroupProxyDelta }),
  };
});

vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

const sftpMapState = (
  overrides: Partial<SFTPProxyMapState> = {},
): SFTPProxyMapState =>
  ({
    data: undefined,
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(() => Promise.resolve()),
    ...overrides,
  }) as SFTPProxyMapState;

// Hands the modal a real fragment ref, the way the detail drawer does.
const EditModalHost = ({
  sftpProxyMap,
}: {
  sftpProxyMap?: SFTPProxyMapState;
}) => {
  const data = useLazyLoadQuery<ResourceGroupSettingModalTestQuery>(
    graphql`
      query ResourceGroupSettingModalTestQuery($name: String!) {
        scaling_group(name: $name) {
          ...ResourceGroupSettingModalFragment
        }
      }
    `,
    { name: 'rg-a' },
  );
  return (
    <ResourceGroupSettingModal
      open
      resourceGroupFrgmt={data.scaling_group}
      sftpProxyMap={sftpProxyMap}
      onRequestClose={vi.fn()}
    />
  );
};

const renderEditModal = ({
  sftpProxyMap,
  failProxyOptions = false,
}: {
  sftpProxyMap?: SFTPProxyMapState;
  failProxyOptions?: boolean;
} = {}) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const seenOperations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  // A queued resolver is dropped after it answers once, and this render
  // issues several operations (the queries, then the mutation) — so re-queue
  // a fresh wrapper before answering each one.
  const resolve = (operation: OperationDescriptor) => {
    const name = operation.request.node.params.name;
    seenOperations.push({ name, variables: operation.request.variables });
    environment.mock.queueOperationResolver((next) => resolve(next));
    if (failProxyOptions && name === 'BAIStorageProxySelectQuery') {
      return new Error('storage volume list failed');
    }
    return MockPayloadGenerator.generate(operation, {
      ScalingGroup: () => EXISTING_GROUP,
      StorageVolumeList: () => ({
        items: [{ proxy: 'local' }, { proxy: 'nfs-1' }],
      }),
    });
  };
  environment.mock.queueOperationResolver(resolve);
  const tree = (map?: SFTPProxyMapState) => (
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <BAIAppProvider>
          <Suspense fallback={null}>
            <EditModalHost sftpProxyMap={map} />
          </Suspense>
        </BAIAppProvider>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  const { rerender } = render(tree(sftpProxyMap));
  return {
    seenOperations,
    rerenderWithMap: (map: SFTPProxyMapState) => rerender(tree(map)),
  };
};

// The multi-select keeps its options in a closed listbox; `aria-selected`
// tells the prefilled proxies apart from the merely offered ones.
const findProxyOption = (name: string) =>
  screen.findByRole('option', { name, hidden: true });

const findUpdateMutation = (
  seenOperations: Array<{ name: string; variables: Record<string, any> }>,
) =>
  seenOperations.find(
    (operation) => operation.name === 'ResourceGroupSettingModalUpdateMutation',
  );

beforeEach(() => {
  testState.isSuperadmin = false;
  applyGroupProxyDelta.mockReset();
  applyGroupProxyDelta.mockResolvedValue([]);
});

describe('ResourceGroupSettingModal save handler', () => {
  it('merges the form over the stored scheduler_opts, keeping unshown keys and explicit 0s', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal();

    // A stored 0 for either field shows as 0, not as an empty field. The
    // question-icon tooltip shares the label text, so match the spinbutton
    // role, not getByLabelText.
    expect(
      await screen.findByRole('spinbutton', {
        name: 'resourceGroup.PendingTimeout',
      }),
    ).toHaveValue('0');
    expect(
      screen.getByRole('spinbutton', {
        name: 'resourceGroup.RetriesToSkipDesc',
      }),
    ).toHaveValue('0');

    // Editing only the description: every other stored key must survive.
    await user.clear(screen.getByLabelText('resourceGroup.Description'));
    await user.type(
      screen.getByLabelText('resourceGroup.Description'),
      'edited',
    );
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const update = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalUpdateMutation',
      );
      expect(update).toBeDefined();
      expect(update?.variables.name).toBe('rg-a');
      const schedulerOpts = JSON.parse(update?.variables.input.scheduler_opts);
      expect(schedulerOpts).toEqual({
        ...STORED_SCHEDULER_OPTS,
        config: {
          ...STORED_SCHEDULER_OPTS.config,
          num_retries_to_skip: 0,
        },
      });
    });
  });

  it('removes a stored value when the user clears its field', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal();

    // Clearing a shown field removes its key: the field is empty, so saving
    // an old value back would silently undo the user's removal.
    await user.clear(
      await screen.findByRole('spinbutton', {
        name: 'resourceGroup.PendingTimeout',
      }),
    );
    await user.clear(
      screen.getByRole('spinbutton', {
        name: 'resourceGroup.RetriesToSkipDesc',
      }),
    );
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const update = seenOperations.find(
        (operation) =>
          operation.name === 'ResourceGroupSettingModalUpdateMutation',
      );
      expect(update).toBeDefined();
      const schedulerOpts = JSON.parse(update?.variables.input.scheduler_opts);
      expect(schedulerOpts).not.toHaveProperty('pending_timeout');
      expect(schedulerOpts.config).not.toHaveProperty('num_retries_to_skip');
      // Unshown keys still survive the edit.
      expect(schedulerOpts.config).toHaveProperty('extra_key', 'keep-me');
      expect(schedulerOpts).toHaveProperty(
        'agent_selection_strategy',
        'dispersed',
      );
    });
  });
});

describe('ResourceGroupSettingModal SFTP storage proxies (superadmin)', () => {
  beforeEach(() => {
    testState.isSuperadmin = true;
  });

  it("prefills the group's proxies from the list's map", async () => {
    const user = userEvent.setup();
    renderEditModal({
      sftpProxyMap: sftpMapState({
        data: { local: ['rg-a'], 'nfs-1': ['rg-b'] },
      }),
    });

    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(await findProxyOption('nfs-1')).toHaveAttribute(
      'aria-selected',
      'false',
    );
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() =>
      expect(applyGroupProxyDelta).toHaveBeenCalledWith(['rg-a'], [], []),
    );
  });

  it('keeps the save baseline from when the field loaded', async () => {
    const user = userEvent.setup();
    const { rerenderWithMap } = renderEditModal({
      sftpProxyMap: sftpMapState({ data: { local: ['rg-a'] } }),
    });
    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // Another admin adds rg-a to nfs-1 and the list's map refetches.
    rerenderWithMap(
      sftpMapState({ data: { local: ['rg-a'], 'nfs-1': ['rg-a'] } }),
    );
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    // Saving untouched must not read the new entry as a deselection.
    await waitFor(() =>
      expect(applyGroupProxyDelta).toHaveBeenCalledWith(['rg-a'], [], []),
    );
  });

  it('shows the failed map read in a modal alert with a refresh, and cannot save', async () => {
    const user = userEvent.setup();
    const refetch = vi.fn(() => Promise.resolve());
    const { seenOperations } = renderEditModal({
      sftpProxyMap: sftpMapState({
        isError: true,
        error: new Error('etcd down'),
        refetch: refetch as unknown as SFTPProxyMapState['refetch'],
      }),
    });

    expect(
      await screen.findByText('storageProxy.SFTPStorageProxiesLoadFailedAlert'),
    ).toBeInTheDocument();
    // No form while the alert stands in for it.
    expect(
      screen.queryByLabelText('resourceGroup.Description'),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /button.Save/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    await user.click(screen.getByRole('button', { name: /button.Refresh/ }));
    expect(refetch).toHaveBeenCalled();
    expect(findUpdateMutation(seenOperations)).toBeUndefined();
    expect(applyGroupProxyDelta).not.toHaveBeenCalled();
  });

  it('keeps the field editable when a refetch fails after it loaded', async () => {
    const user = userEvent.setup();
    const { rerenderWithMap } = renderEditModal({
      sftpProxyMap: sftpMapState({ data: { local: ['rg-a'] } }),
    });
    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    rerenderWithMap(
      sftpMapState({
        data: { local: ['rg-a'] },
        isError: true,
        error: new Error('etcd down'),
      }),
    );
    // The field stays, with the proxies it was prefilled with.
    expect(
      screen.queryByText('storageProxy.SFTPStorageProxiesLoadFailedAlert'),
    ).not.toBeInTheDocument();
    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(screen.getByRole('button', { name: /button.Save/ }));
    await waitFor(() =>
      expect(applyGroupProxyDelta).toHaveBeenCalledWith(['rg-a'], [], []),
    );
  });

  it('brings the field in with the fresh proxies once a refresh succeeds', async () => {
    const user = userEvent.setup();
    const { rerenderWithMap } = renderEditModal({
      sftpProxyMap: sftpMapState({
        isError: true,
        error: new Error('etcd down'),
      }),
    });
    expect(
      await screen.findByText('storageProxy.SFTPStorageProxiesLoadFailedAlert'),
    ).toBeInTheDocument();

    rerenderWithMap(sftpMapState({ data: { 'nfs-1': ['rg-a'] } }));
    expect(await findProxyOption('nfs-1')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(
      screen.queryByText('storageProxy.SFTPStorageProxiesLoadFailedAlert'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /button.Save/ }));
    await waitFor(() =>
      expect(applyGroupProxyDelta).toHaveBeenCalledWith(['rg-a'], [], []),
    );
  });

  it('falls back to a disabled field when the proxy options fail to load', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal({
      sftpProxyMap: sftpMapState({ data: { local: ['rg-a'] } }),
      failProxyOptions: true,
    });

    expect(
      await screen.findByText('storageProxy.FailedToLoadStorageProxyList'),
    ).toBeInTheDocument();
    expect(await findProxyOption('local')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(screen.getByRole('button', { name: /button.Save/ }));
    await waitFor(() =>
      expect(findUpdateMutation(seenOperations)).toBeDefined(),
    );
    expect(applyGroupProxyDelta).not.toHaveBeenCalled();
  });
});
