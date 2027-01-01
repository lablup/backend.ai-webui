import type { useReloadEntityLabelsQuery } from '../../__generated__/useReloadEntityLabelsQuery.graphql';
import queryNode from '../../__generated__/useReloadEntityLabelsQuery.graphql';
import BAIEntityLabelSettingModal from './BAIEntityLabelSettingModal';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { fetchQuery } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

const message = vi.hoisted(() => ({ success: vi.fn() }));

vi.mock('../../app-shim', () => ({ App: { useApp: () => ({ message }) } }));

const variables = { id: 'user-1' };

const response = (labels: Array<[string, string, string]>) => ({
  data: {
    node: {
      __typename: 'User',
      id: 'user-1',
      entityLabels: {
        items: labels.map(([fieldId, key, value]) => ({
          id: `label-${fieldId}`,
          fieldId,
          key,
          value,
        })),
      },
    },
  },
});

const Harness = () => {
  const { node } = useLazyLoadQuery<useReloadEntityLabelsQuery>(
    queryNode,
    variables,
  );
  return (
    <BAIEntityLabelSettingModal
      open
      entityType="user"
      targets={[{ entityId: 'u1' }]}
      entityLabelsFrgmt={node.ok ? node.value?.entityLabels : null}
      onRequestClose={() => {}}
    />
  );
};

const initialLabels: Array<[string, string, string]> = [
  ['l1', 'env', 'prod'],
  ['l2', 'team', 'infra'],
];

const openModal = async () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation(response(initialLabels));
  });
  await screen.findByRole('textbox', { name: 'Value 2' });
  return environment;
};

/** Another screen adds a label and the list refetches. */
const addLabelElsewhere = async (
  environment: ReturnType<typeof createMockEnvironment>,
) => {
  fetchQuery(environment, queryNode, variables, {
    fetchPolicy: 'network-only',
  }).subscribe({});
  await act(async () => {
    environment.mock.resolveMostRecentOperation(
      response([...initialLabels, ['l3', 'tier', 'gold']]),
    );
  });
};

const save = async (environment: ReturnType<typeof createMockEnvironment>) => {
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  return environment.mock
    .getAllOperations()
    .map((operation) => [
      operation.request.node.params.name,
      operation.request.variables.input,
    ]);
};

const setOf = (key: string, value: string) => [
  'BAIEntityLabelSettingModalSetMutation',
  { items: [{ target: { type: 'user', id: 'u1' }, key, value }] },
];
const purgeOf = (...ids: string[]) => [
  'BAIEntityLabelSettingModalPurgeMutation',
  { ids },
];

describe('BAIEntityLabelSettingModal save after the labels changed elsewhere', () => {
  it('purges nothing the dialog never showed', async () => {
    const environment = await openModal();
    await addLabelElsewhere(environment);

    expect(await save(environment)).toEqual([]);
  });

  it('purges only the row the user removed', async () => {
    const environment = await openModal();
    await addLabelElsewhere(environment);
    await userEvent.click(
      screen.getAllByRole('button', { name: /remove|delete/i })[1],
    );

    expect(await save(environment)).toEqual([purgeOf('l2')]);
  });

  it('upserts only the value the user changed', async () => {
    const environment = await openModal();
    await addLabelElsewhere(environment);
    const value = screen.getByRole('textbox', { name: 'Value 2' });
    await userEvent.clear(value);
    await userEvent.type(value, 'ml');

    expect(await save(environment)).toEqual([setOf('team', 'ml')]);
  });
});
