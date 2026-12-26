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
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('../../hooks/useBAIi18n', () => ({
  useBAIi18n: () => ({ t: (key: string) => key }),
}));

// The select runs its own query; the save does not need a picked policy.
vi.mock('./BAIProjectResourcePolicySelect', () => ({ default: () => null }));

const Harness = ({ onOk }: { onOk: () => void }) => {
  const { group_node } = useLazyLoadQuery<BAIProjectBulkEditModalTestQuery>(
    graphql`
      query BAIProjectBulkEditModalTestQuery @relay_test_operation {
        group_node(id: "global-1") {
          ...BAIProjectBulkEditModalFragment
        }
      }
    `,
    {},
  );
  return (
    <BAIProjectBulkEditModal
      open
      selectedProjectsFrgmt={group_node ? [group_node] : []}
      onOk={onOk}
    />
  );
};

describe('BAIProjectBulkEditModal', () => {
  it('keeps Save pending until every project is updated, then calls onOk', async () => {
    const environment = createMockEnvironment();
    const user = userEvent.setup();
    const onOk = vi.fn();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness onOk={onOk} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    act(() =>
      environment.mock.resolveMostRecentOperation({
        data: {
          group_node: { id: 'global-1', name: 'alpha', row_id: 'project-1' },
        },
      }),
    );

    const save = await screen.findByRole('button', {
      name: 'general.button.Save',
    });
    await user.dblClick(save);
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(save).toHaveAttribute('aria-busy', 'true');
    expect(onOk).not.toHaveBeenCalled();

    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: { modify_group: { ok: true } },
      }),
    );
    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
  });
});
