/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BAIProjectSettingModalQuery } from '../../__generated__/BAIProjectSettingModalQuery.graphql';
import BAIProjectSettingModal, {
  BAIProjectSettingQuery,
} from './BAIProjectSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { loadQuery, RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const { message } = vi.hoisted(() => ({
  message: { success: vi.fn(), error: vi.fn(), warning: vi.fn() },
}));

vi.mock('../../hooks/useBAIi18n', () => ({
  useBAIi18n: () => ({ t: (key: string) => key }),
}));

vi.mock('../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

vi.mock('../provider/BAIClientProvider/hooks/useConnectedBAIClient', () => ({
  default: () => ({ _config: { domainName: 'default' } }),
}));

vi.mock('../provider/BAIMetaDataProvider/hooks/useBAIResourceSlots', () => ({
  default: () => ({ resourceSlots: {}, deviceMetaData: {} }),
}));

// The selects run their own queries; only the picked resource group matters.
vi.mock('./BAIResourceGroupSelect', () => ({
  default: ({ onChange }: { onChange?: (value: string[]) => void }) => (
    <button type="button" onClick={() => onChange?.(['gpu'])}>
      pick-resource-group
    </button>
  ),
}));
vi.mock('./BAIProjectResourcePolicySelect', () => ({ default: () => null }));
vi.mock('../BAIAllowedHostNamesSelect', () => ({ default: () => null }));

const KEY = 'comp:BAIProjectSettingModal';
const CREATE = 'BAIProjectSettingModalCreateMutation';
const ASSOCIATE = 'BAIProjectSettingModalAssociateMutation';

const setup = async ({ withResourceGroup = true } = {}) => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const onOk = vi.fn();
  const onCancel = vi.fn();
  const queryRef = loadQuery<BAIProjectSettingModalQuery>(
    environment,
    BAIProjectSettingQuery,
    {},
  );
  // A queued resolver never sees a `loadQuery` request, so resolve it here.
  environment.mock.resolveMostRecentOperation({
    data: { vfolder_host_permissions: { vfolder_host_permission_list: [] } },
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback="loading">
        <BAIProjectSettingModal
          open
          queryRef={queryRef}
          projectFragment={null}
          onOk={onOk}
          onCancel={onCancel}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await user.type(
    await screen.findByRole('textbox', { name: `${KEY}.Name` }),
    'e2e-project',
  );
  if (withResourceGroup) {
    await user.click(screen.getByText('pick-resource-group'));
  }

  const findOperation = async (name: string) => {
    const find = () =>
      environment.mock
        .getAllOperations()
        .find((operation) => operation.request.node.params.name === name);
    await waitFor(() => expect(find()).toBeDefined());
    return find()!;
  };

  await user.click(screen.getByRole('button', { name: 'OK' }));
  const create = await findOperation(CREATE);
  act(() =>
    environment.mock.resolve(create, {
      data: { create_group: { ok: true, msg: '', group: { id: 'new-id' } } },
    }),
  );
  return { environment, user, onOk, onCancel, findOperation };
};

describe('BAIProjectSettingModal create', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('waits for the resource groups before it announces success and closes', async () => {
    const { environment, user, onOk, onCancel, findOperation } = await setup();
    const associate = await findOperation(ASSOCIATE);
    expect(associate.request.variables).toEqual({
      scaling_groups: ['gpu'],
      user_group: 'new-id',
    });
    expect(message.success).not.toHaveBeenCalled();
    expect(onOk).not.toHaveBeenCalled();

    // Closing now would let `onOk` fire later on a dismissed modal.
    await user.click(
      screen.getByRole('button', { name: 'general.button.Cancel' }),
    );
    expect(onCancel).not.toHaveBeenCalled();

    act(() =>
      environment.mock.resolve(associate, {
        data: {
          associate_scaling_groups_with_user_group: { ok: true, msg: '' },
        },
      }),
    );
    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    expect(message.success.mock.calls).toEqual([[`${KEY}.ProjectCreated`]]);
    expect(message.warning).not.toHaveBeenCalled();
  });

  it.each<
    [
      string,
      (
        environment: ReturnType<typeof createMockEnvironment>,
        operation: Parameters<
          ReturnType<typeof createMockEnvironment>['mock']['resolve']
        >[0],
      ) => void,
    ]
  >([
    [
      'is refused',
      (environment, operation) =>
        environment.mock.resolve(operation, {
          data: {
            associate_scaling_groups_with_user_group: {
              ok: false,
              msg: 'reason',
            },
          },
        }),
    ],
    [
      'returns GraphQL errors',
      (environment, operation) =>
        environment.mock.resolve(operation, {
          data: { associate_scaling_groups_with_user_group: null },
          errors: [{ message: 'reason' }],
        } as Parameters<typeof environment.mock.resolve>[1]),
    ],
    [
      'request fails',
      (environment, operation) =>
        environment.mock.reject(operation, new Error('reason')),
    ],
  ])(
    'says the project exists without its resource groups when the association %s',
    async (_name, fail) => {
      const { environment, onOk, findOperation } = await setup();
      const associate = await findOperation(ASSOCIATE);
      act(() => fail(environment, associate));

      // The caller still closes and refetches: the project exists.
      await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
      expect(message.warning.mock.calls).toEqual([
        [`${KEY}.ProjectCreatedWithoutResourceGroups`],
      ]);
      expect(message.error.mock.calls).toEqual([['reason']]);
      expect(message.success).not.toHaveBeenCalled();
    },
  );

  it('finishes right after the create when no resource group was picked', async () => {
    const { environment, onOk } = await setup({ withResourceGroup: false });
    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    expect(message.success.mock.calls).toEqual([[`${KEY}.ProjectCreated`]]);
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
