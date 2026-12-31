/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BAIProjectBulkEditModalTestQuery } from '../../__generated__/BAIProjectBulkEditModalTestQuery.graphql';
import BAIProjectBulkEditModal from './BAIProjectBulkEditModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { message } = vi.hoisted(() => ({ message: { error: vi.fn() } }));

vi.mock('../../hooks/useBAIi18n', () => ({
  useBAIi18n: () => ({ t: (key: string) => key }),
}));

vi.mock('../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

// The select runs its own query; only the picked policy matters.
vi.mock('./BAIProjectResourcePolicySelect', () => ({
  default: ({
    value,
    onChange,
  }: {
    value?: string;
    onChange?: (value: string) => void;
  }) => (
    <button type="button" onClick={() => onChange?.('gpu-policy')}>
      policy: {value}
    </button>
  ),
}));

const Harness = ({
  onOk,
  onCancelAfterPartialSave,
  onCancel,
}: {
  onOk: () => void;
  onCancelAfterPartialSave: (savedProjectIds: Array<string>) => void;
  onCancel: () => void;
}) => {
  const { group_nodes } = useLazyLoadQuery<BAIProjectBulkEditModalTestQuery>(
    graphql`
      query BAIProjectBulkEditModalTestQuery @relay_test_operation {
        group_nodes(first: 2) {
          edges {
            node {
              ...BAIProjectBulkEditModalFragment
            }
          }
        }
      }
    `,
    {},
  );
  return (
    <BAIProjectBulkEditModal
      open
      selectedProjectsFrgmt={(group_nodes?.edges ?? []).flatMap((edge) =>
        edge?.node ? [edge.node] : [],
      )}
      onOk={onOk}
      onCancelAfterPartialSave={onCancelAfterPartialSave}
      onCancel={onCancel}
    />
  );
};

const submit = async ({ isDoubleClick = false } = {}) => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const onOk = vi.fn();
  const onCancelAfterPartialSave = vi.fn();
  const onCancel = vi.fn();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      GroupConnection: () => ({
        edges: ['a', 'b'].map((id) => ({
          node: { id, row_id: `row-${id}`, name: `project-${id}` },
        })),
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness
          onOk={onOk}
          onCancelAfterPartialSave={onCancelAfterPartialSave}
          onCancel={onCancel}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await user.click(await screen.findByRole('button', { name: /^policy/ }));
  const save = screen.getByRole('button', { name: 'general.button.Save' });
  await (isDoubleClick ? user.dblClick(save) : user.click(save));
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(2),
  );
  const [first, second] = environment.mock.getAllOperations();
  const answer = (
    operation: typeof first,
    modify_group: { ok: boolean; msg: string },
  ) =>
    act(async () =>
      environment.mock.resolve(operation, { data: { modify_group } }),
    );
  return {
    environment,
    user,
    save,
    onOk,
    onCancelAfterPartialSave,
    onCancel,
    first,
    second,
    answer,
  };
};

describe('BAIProjectBulkEditModal save', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls onOk once every project is saved, and cannot be cancelled before', async () => {
    const {
      user,
      onOk,
      onCancelAfterPartialSave,
      onCancel,
      first,
      second,
      answer,
    } = await submit();
    await answer(first, { ok: true, msg: '' });
    await user.click(
      screen.getByRole('button', { name: 'general.button.Cancel' }),
    );
    expect(onCancel).not.toHaveBeenCalled();
    expect(onOk).not.toHaveBeenCalled();

    await answer(second, { ok: true, msg: '' });
    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    expect(onCancelAfterPartialSave).not.toHaveBeenCalled();
    expect(message.error).not.toHaveBeenCalled();
  });

  it('sends one request per project on a double click and keeps Save pending', async () => {
    const { onOk, save, first, second, answer, environment } = await submit({
      isDoubleClick: true,
    });
    expect(environment.mock.getAllOperations()).toHaveLength(2);
    expect(save).toHaveAttribute('aria-busy', 'true');

    await answer(first, { ok: true, msg: '' });
    await answer(second, { ok: true, msg: '' });
    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
  });

  it.each(['is refused', 'fails'])(
    'keeps the input and shows the reason when one project %s',
    async (kind) => {
      const {
        environment,
        user,
        onOk,
        onCancel,
        onCancelAfterPartialSave,
        first,
        second,
        answer,
      } = await submit();
      if (kind === 'fails') {
        await act(async () =>
          environment.mock.reject(first, new Error('policy not allowed')),
        );
      } else {
        await answer(first, { ok: false, msg: 'policy not allowed' });
      }
      await answer(second, { ok: true, msg: '' });

      await waitFor(() =>
        expect(message.error.mock.calls).toEqual([['policy not allowed']]),
      );
      expect(onOk).not.toHaveBeenCalled();
      expect(
        screen.getByRole('button', { name: 'policy: gpu-policy' }),
      ).toBeInTheDocument();
      // A refetch while the dialog is open could take the input with it.
      expect(onCancelAfterPartialSave).not.toHaveBeenCalled();

      await user.click(
        screen.getByRole('button', { name: 'general.button.Cancel' }),
      );
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onCancelAfterPartialSave.mock.calls).toEqual([[['b']]]);
    },
  );

  it('reports no partial save when every project is refused', async () => {
    const {
      user,
      onOk,
      onCancel,
      onCancelAfterPartialSave,
      first,
      second,
      answer,
    } = await submit();
    await answer(first, { ok: false, msg: 'policy not allowed' });
    await answer(second, { ok: false, msg: 'policy not allowed' });

    await waitFor(() =>
      expect(message.error.mock.calls).toEqual([['policy not allowed']]),
    );
    await user.click(
      screen.getByRole('button', { name: 'general.button.Cancel' }),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCancelAfterPartialSave).not.toHaveBeenCalled();
    expect(onOk).not.toHaveBeenCalled();
  });
});
