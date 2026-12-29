/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { ContainerRegistryNamespaceModalTestQuery } from '../__generated__/ContainerRegistryNamespaceModalTestQuery.graphql';
import ContainerRegistryNamespaceModal from './ContainerRegistryNamespaceModal';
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

const mockMessageError = vi.fn();

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../app-shim')>()),
  App: { useApp: () => ({ message: { error: mockMessageError } }) },
}));
vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentScope: () => ({ domainId: 'domain-uuid' }),
}));
vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({ blockList: [] }),
}));

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    // The settings editor is outside what these tests cover.
    BAICodeEditor: () => React.createElement('div'),
    // One toggle per project instead of the server-backed select.
    BAIAdminProjectSelect: ({
      value = [],
      onChange,
    }: {
      value?: string[];
      onChange?: (value: string[]) => void;
    }) =>
      ['project-a', 'project-b'].map((id) =>
        React.createElement(
          'button',
          {
            key: id,
            type: 'button',
            'aria-pressed': value.includes(id),
            onClick: () =>
              onChange?.(
                value.includes(id)
                  ? value.filter((v) => v !== id)
                  : [...value, id],
              ),
          },
          id,
        ),
      ),
  };
});

const CREATE = 'ContainerRegistryNamespaceModalCreateMutation';
const UPDATE = 'ContainerRegistryNamespaceModalUpdateMutation';
const LINK = 'ContainerRegistryNamespaceModalLinkProjectsMutation';
const UNLINK = 'ContainerRegistryNamespaceModalUnlinkProjectsMutation';

const CREATED = {
  entityId: 'namespace-1',
  registryId: 'server-1',
  namespace: 'team',
};

/** A bulk answer: `failures` names the projects the server refused. */
type Answer = { failures?: string[]; reject?: boolean };

const EditHarness = (props: { onOk: () => void; onCancel: () => void }) => {
  const { adminContainerRegistryNamespaces } =
    useLazyLoadQuery<ContainerRegistryNamespaceModalTestQuery>(
      graphql`
        query ContainerRegistryNamespaceModalTestQuery @relay_test_operation {
          adminContainerRegistryNamespaces(limit: 1) {
            items {
              ...ContainerRegistryNamespaceModalFragment
            }
          }
        }
      `,
      {},
    );
  return (
    <ContainerRegistryNamespaceModal
      open
      {...props}
      namespaceFrgmt={adminContainerRegistryNamespaces?.items[0]}
    />
  );
};

/** `answers` are consumed in order by the link and unlink requests. */
const renderModal = (answers: Answer[] = [], { isEdit = false } = {}) => {
  const environment = createMockEnvironment();
  const requests: Array<{ name: string; variables: any }> = [];
  const answer = () =>
    environment.mock.queueOperationResolver((operation) => {
      const name = operation.request.node.params.name;
      const { variables } = operation.request;
      requests.push({ name, variables });
      answer();
      if (name === CREATE) {
        return {
          data: {
            adminCreateContainerRegistryNamespace: { id: 'ns:1', ...CREATED },
          },
        };
      }
      if (name === UPDATE) {
        return {
          data: {
            updateContainerRegistryNamespace: {
              id: 'ns:1',
              ...CREATED,
              namespace: variables.input.namespace,
              settings: {},
            },
          },
        };
      }
      if (name === LINK || name === UNLINK) {
        const { failures = [], reject } = answers.shift() ?? {};
        if (reject) return new Error('request refused');
        const items: Array<{ projectId: string }> = variables.input.items;
        const successes = items
          .filter(({ projectId }) => !failures.includes(projectId))
          .map(({ projectId }) => ({
            id: `link:${projectId}`,
            purgedId: `link:${projectId}`,
            projectId,
            namespaceId: CREATED.entityId,
          }));
        const failed = failures.map((projectId) => ({
          projectId,
          message: `cannot change ${projectId}`,
        }));
        return {
          data: {
            [name === LINK
              ? 'partialBulkLinkProjectContainerRegistry'
              : 'partialBulkUnlinkProjectContainerRegistry']: {
              successes,
              failed,
            },
          },
        };
      }
      return MockPayloadGenerator.generate(operation, {
        ContainerRegistryNamespace: () => ({
          ...CREATED,
          settings: {},
          projects: {
            items: [
              {
                projectId: 'project-a',
                project: { type: 'GENERAL', state: 'READY' },
              },
            ],
          },
        }),
      });
    });
  answer();
  const onOk = vi.fn();
  const onCancel = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        {isEdit ? (
          <EditHarness onOk={onOk} onCancel={onCancel} />
        ) : (
          <ContainerRegistryNamespaceModal
            open
            onOk={onOk}
            onCancel={onCancel}
            initialValues={{ registryId: 'server-1', namespace: 'team' }}
          />
        )}
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  const requestsOf = (operationName: string) =>
    requests.filter(({ name }) => name === operationName);
  const linkedIds = (operationName: string) =>
    requestsOf(operationName).map(({ variables }) =>
      variables.input.items.map(
        (item: { projectId: string }) => item.projectId,
      ),
    );
  return { onOk, onCancel, requestsOf, linkedIds };
};

const selectBoth = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: 'project-a' }));
  await user.click(screen.getByRole('button', { name: 'project-b' }));
};

const save = (user: ReturnType<typeof userEvent.setup>, name = 'button.Add') =>
  user.click(screen.getByRole('button', { name }));

describe('ContainerRegistryNamespaceModal save', () => {
  beforeEach(() => {
    mockMessageError.mockClear();
  });

  it('shows only the reason and stays open when a project is not linked', async () => {
    const user = userEvent.setup();
    const { onOk, onCancel } = renderModal([{ failures: ['project-b'] }]);

    await selectBoth(user);
    await save(user);

    await waitFor(() =>
      expect(mockMessageError).toHaveBeenCalledWith('cannot change project-b'),
    );
    expect(onOk).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not create again and sends only the failed project on a retry', async () => {
    const user = userEvent.setup();
    const { onOk, requestsOf, linkedIds } = renderModal([
      { failures: ['project-b'] },
    ]);

    await selectBoth(user);
    await save(user);
    await waitFor(() => expect(mockMessageError).toHaveBeenCalled());
    const name = screen.getByLabelText('environment.Namespace');
    await user.clear(name);
    await user.type(name, 'team-2');
    await save(user);

    await waitFor(() =>
      expect(onOk).toHaveBeenCalledWith(
        'create',
        expect.objectContaining({ namespace: 'team-2' }),
      ),
    );
    expect(requestsOf(CREATE)).toHaveLength(1);
    expect(requestsOf(UPDATE).map(({ variables }) => variables)).toEqual([
      { id: 'namespace-1', input: { namespace: 'team-2' } },
    ]);
    expect(linkedIds(LINK)).toEqual([
      ['project-a', 'project-b'],
      ['project-b'],
    ]);
  });

  it('stays open when the link request is refused, and links again on a retry', async () => {
    const user = userEvent.setup();
    const { onOk, requestsOf, linkedIds } = renderModal([{ reject: true }]);

    await selectBoth(user);
    await save(user);
    await waitFor(() => expect(mockMessageError).toHaveBeenCalled());
    expect(onOk).not.toHaveBeenCalled();

    await save(user);

    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    expect(requestsOf(CREATE)).toHaveLength(1);
    expect(requestsOf(UPDATE)).toHaveLength(0);
    expect(linkedIds(LINK)).toEqual([
      ['project-a', 'project-b'],
      ['project-a', 'project-b'],
    ]);
  });

  it('reports the created namespace once every project is linked', async () => {
    const user = userEvent.setup();
    const { onOk } = renderModal();

    await selectBoth(user);
    await save(user);

    await waitFor(() =>
      expect(onOk).toHaveBeenCalledWith(
        'create',
        expect.objectContaining(CREATED),
      ),
    );
    expect(mockMessageError).not.toHaveBeenCalled();
  });

  it('hands the saved namespace to onCancel when closed after a failure', async () => {
    const user = userEvent.setup();
    const { onOk, onCancel } = renderModal([{ failures: ['project-b'] }]);

    await selectBoth(user);
    await save(user);
    await waitFor(() => expect(mockMessageError).toHaveBeenCalled());
    await user.click(
      screen.getByRole('button', { name: 'general.button.Cancel' }),
    );

    expect(onCancel).toHaveBeenCalledWith(expect.objectContaining(CREATED));
    expect(onOk).not.toHaveBeenCalled();
  });

  it('sends only the failed removal again when the addition succeeded', async () => {
    const user = userEvent.setup();
    const { onOk, linkedIds } = renderModal([{}, { failures: ['project-a'] }], {
      isEdit: true,
    });

    // project-a is allowed already: swap it for project-b.
    await selectBoth(user);
    await save(user, 'button.Save');
    await waitFor(() => expect(mockMessageError).toHaveBeenCalled());
    expect(onOk).not.toHaveBeenCalled();

    await save(user, 'button.Save');

    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
    expect(linkedIds(LINK)).toEqual([['project-b']]);
    expect(linkedIds(UNLINK)).toEqual([['project-a'], ['project-a']]);
  });
});
