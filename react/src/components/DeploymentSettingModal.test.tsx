/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentSettingModalTestQuery } from '../__generated__/DeploymentSettingModalTestQuery.graphql';
import DeploymentSettingModal, {
  type DeploymentFirstRevisionModalProps,
} from './DeploymentSettingModal';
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
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3410).
 *
 * These tests exercise external behavior only: props in, rendered output and
 * mutation variables out. They intentionally do not assert which hooks the
 * component calls internally.
 */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'en',
      changeLanguage: () => new Promise(() => {}),
    },
    ready: true,
  }),
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}));

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useCurrentDomainValue: () => 'default',
    useWebUINavigate: () => vi.fn(),
  };
});

vi.mock('../hooks/useRouteScope', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useRouteScope')>();
  return {
    ...originalModule,
    useProjectPath: () => (path: string) => `/${path}`,
  };
});

// `ProjectSelectForAdminPage` is deliberately NOT mocked: the modal must not
// render any project selector at all, and a missing mock would surface as a
// real (suspending) component rather than a silently passing assertion.

// The resource-group select fetches per-project resource groups internally;
// stub it to a button that commits a fixed choice through the Form.Item
// injected `onChange`.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    BAIScopedResourceGroupSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-resource-group-select',
          type: 'button',
          disabled: props.disabled,
          // Surfaced so a test can assert which project scopes the options.
          'data-project-ids': JSON.stringify(props.scope?.projectIds),
          onClick: () => props.onChange?.('mock-resource-group-id'),
        },
        'select-resource-group',
      ),
  };
});

// The window of a create: a stub that shows the settings it is handed and
// confirms a fixed revision.
const FirstRevisionModalStub = ({
  resourceGroupId,
  header,
  footer,
  validateSettings,
  onSubmit,
  refusal,
}: DeploymentFirstRevisionModalProps) => (
  <div
    data-testid="mock-first-revision"
    data-resource-group-id={resourceGroupId ?? ''}
    data-refused={!!refusal}
  >
    {header}
    {footer}
    <button
      type="button"
      onClick={() => {
        validateSettings()
          .then(() =>
            onSubmit({
              modelMountConfig: {
                vfolderId: 'model-folder-id',
                mountDestination: '/models',
              },
            } as never),
          )
          .catch(() => {});
      }}
    >
      submit-first-revision
    </button>
  </div>
);

const renderModal = (
  project: { id: string; name: string },
  { onRequestClose = vi.fn(), withFirstRevision = true } = {},
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <>
        <DeploymentSettingModal
          open
          project={project}
          FirstRevisionModal={
            withFirstRevision ? FirstRevisionModalStub : undefined
          }
          onRequestClose={onRequestClose}
        />
      </>
    </RelayEnvironmentProvider>,
  );
  return { environment, onRequestClose };
};

// The resource-group lookup of a create is a request of its own.
const getCreateMutations = (environment: RelayMockEnvironment) =>
  environment.mock
    .getAllOperations()
    .filter(
      (operation) =>
        operation.request.node.params.name ===
        'DeploymentSettingModalCreateMutation',
    );

const answerResourceGroups = (
  environment: RelayMockEnvironment,
  ids: string[],
) =>
  act(() =>
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        ResourceGroupPage: () => ({
          items: ids.map((id) => ({ id, entityId: id })),
        }),
      }),
    ),
  );

const fillRequiredFieldsAndSubmit = async (
  user: ReturnType<typeof userEvent.setup>,
) => {
  await user.type(
    screen.getByPlaceholderText('deployment.NamePlaceholder'),
    'contract-deployment',
  );
  await user.click(screen.getByTestId('mock-resource-group-select'));
  await user.click(
    screen.getByRole('button', { name: 'submit-first-revision' }),
  );
};

describe('DeploymentSettingModal project prop contract (ADR-0001)', () => {
  it('renders no project selector and targets exactly the given project when `project` is non-null', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    // Fixed mode: the modal must not embed its own project selector.
    expect(screen.queryByTestId('mock-project-select')).not.toBeInTheDocument();

    await fillRequiredFieldsAndSubmit(user);

    await waitFor(() => {
      expect(getCreateMutations(environment)).toHaveLength(1);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(
      'DeploymentSettingModalCreateMutation',
    );
    // The mutation carries exactly the project passed by the page.
    expect(operation.request.variables.input.projectId).toBe(
      'fixed-project-id',
    );
    expect(operation.request.variables.input.name).toBe('contract-deployment');
    expect(operation.request.variables.input.resourceGroupId).toBe(
      'mock-resource-group-id',
    );
    // The first revision goes in the same request.
    expect(operation.request.variables.input.initialRevision).toEqual({
      modelMountConfig: {
        vfolderId: 'model-folder-id',
        mountDestination: '/models',
      },
    });
  });

  it('cannot submit a create without the create window', async () => {
    renderModal(
      { id: 'fixed-project-id', name: 'fixed-project-name' },
      { withFirstRevision: false },
    );
    expect(
      screen.getByRole('button', { name: 'button.Create' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('scopes the resource-group options to the given project', async () => {
    renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    expect(screen.getByTestId('mock-resource-group-select')).toHaveAttribute(
      'data-project-ids',
      JSON.stringify(['fixed-project-id']),
    );
  });
});

describe('DeploymentSettingModal deployment name length', () => {
  it('keeps a pasted over-long name and rejects it on submit', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    const input = screen.getByPlaceholderText('deployment.NamePlaceholder');
    expect(input).not.toHaveAttribute('maxLength');
    await user.click(input);
    await user.paste('a'.repeat(92));
    expect(input).toHaveValue('a'.repeat(92));

    await user.click(screen.getByTestId('mock-resource-group-select'));
    await user.click(
      screen.getByRole('button', { name: 'submit-first-revision' }),
    );

    expect(
      await screen.findByText('deployment.NameMaxLength'),
    ).toBeInTheDocument();
    expect(getCreateMutations(environment)).toHaveLength(0);
  });

  it('accepts a 91-character name', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    await user.click(screen.getByPlaceholderText('deployment.NamePlaceholder'));
    await user.paste('a'.repeat(91));
    await user.click(screen.getByTestId('mock-resource-group-select'));
    await user.click(
      screen.getByRole('button', { name: 'submit-first-revision' }),
    );

    await waitFor(() => {
      expect(getCreateMutations(environment)).toHaveLength(1);
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input.name,
    ).toBe('a'.repeat(91));
  });
});

const EditModalRenderer = ({
  onRequestClose = vi.fn(),
}: {
  onRequestClose?: (success: boolean) => void;
}) => {
  const data = useLazyLoadQuery<DeploymentSettingModalTestQuery>(
    graphql`
      query DeploymentSettingModalTestQuery @relay_test_operation {
        deployment(id: "00000000-0000-0000-0000-000000000001") {
          ...DeploymentSettingModal_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <DeploymentSettingModal
      open
      deploymentFrgmt={data.deployment}
      onRequestClose={onRequestClose}
    />
  ) : null;
};

describe('DeploymentSettingModal edit mode', () => {
  it('renders the current values without a project', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({ name: 'existing-deployment' }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <EditModalRenderer />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    expect(
      await screen.findByDisplayValue('existing-deployment'),
    ).toBeInTheDocument();
  });
});

describe('DeploymentSettingModal rejected create', () => {
  it.each(['image_create_forbidden', 'deployment_create_conflict'])(
    'keeps the create window and hands it the %s failure',
    async (code) => {
      const user = userEvent.setup();
      const { environment, onRequestClose } = renderModal({
        id: 'fixed-project-id',
        name: 'fixed-project-name',
      });

      await fillRequiredFieldsAndSubmit(user);
      await waitFor(() => {
        expect(getCreateMutations(environment)).toHaveLength(1);
      });
      const operation = environment.mock.getMostRecentOperation();
      act(() => {
        environment.mock.nextValue(operation, {
          data: null,
          errors: [
            {
              message: 'Refused',
              extensions: { code },
            },
          ],
        } as never);
      });

      await waitFor(() => {
        expect(screen.getByTestId('mock-first-revision')).toHaveAttribute(
          'data-refused',
          'true',
        );
      });
      expect(onRequestClose).not.toHaveBeenCalled();
    },
  );
});

describe('DeploymentSettingModal resource group default', () => {
  const project = { id: 'fixed-project-id', name: 'fixed-project-name' };
  const goNext = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(
      screen.getByPlaceholderText('deployment.NamePlaceholder'),
      'single-group',
    );
    await user.click(
      screen.getByRole('button', { name: 'submit-first-revision' }),
    );
  };

  it('chooses the only resource group of the project', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(project);
    answerResourceGroups(environment, ['only-group']);

    await goNext(user);

    await waitFor(() => {
      expect(getCreateMutations(environment)).toHaveLength(1);
    });
    expect(screen.getByTestId('mock-first-revision')).toHaveAttribute(
      'data-resource-group-id',
      'only-group',
    );
  });

  it('keeps the group the user chose before a late answer', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(project);
    await user.click(screen.getByTestId('mock-resource-group-select'));
    answerResourceGroups(environment, ['only-group']);

    await goNext(user);

    await waitFor(() => {
      expect(getCreateMutations(environment)).toHaveLength(1);
    });
    expect(screen.getByTestId('mock-first-revision')).toHaveAttribute(
      'data-resource-group-id',
      'mock-resource-group-id',
    );
  });

  it('leaves the choice to the user when there are two', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(project);
    answerResourceGroups(environment, ['group-a', 'group-b']);

    await goNext(user);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(getCreateMutations(environment)).toHaveLength(0);
  });
});

describe('DeploymentSettingModal edit of a model deployment', () => {
  const renderEdit = (managedBy: 'MODEL_DEPLOYMENT' | null) => {
    const environment = createMockEnvironment();
    const onRequestClose = vi.fn();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({
          entityId: 'deployment-id',
          name: 'old-name',
          tags: [],
          openToPublic: false,
          replicaCount: 1,
          managedBy,
        }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <EditModalRenderer onRequestClose={onRequestClose} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    return { environment, onRequestClose };
  };

  const rename = async (
    user: ReturnType<typeof userEvent.setup>,
    replicas?: string,
  ) => {
    const name = await screen.findByDisplayValue('old-name');
    await user.clear(name);
    await user.type(name, 'new-name');
    if (replicas) {
      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, replicas);
    }
    await user.click(screen.getByRole('button', { name: 'button.Save' }));
  };

  const latest = async (
    environment: RelayMockEnvironment,
    mutation: string,
  ) => {
    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe(mutation);
    });
    return environment.mock.getMostRecentOperation();
  };

  it('renames through the model deployment API, then saves the rest', async () => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderEdit('MODEL_DEPLOYMENT');
    await rename(user, '3');

    const model = await latest(
      environment,
      'DeploymentSettingModalModelUpdateMutation',
    );
    expect(model.request.variables).toEqual({
      id: 'deployment-id',
      input: { name: 'new-name' },
    });
    act(() =>
      environment.mock.resolve(model, MockPayloadGenerator.generate(model)),
    );

    const rest = await latest(
      environment,
      'DeploymentSettingModalUpdateMutation',
    );
    expect(rest.request.variables).toEqual({
      id: 'deployment-id',
      input: { replicaCount: 3 },
    });
    act(() =>
      environment.mock.resolve(rest, MockPayloadGenerator.generate(rest)),
    );
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
  });

  it('saves nothing else when the rename is refused', async () => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderEdit('MODEL_DEPLOYMENT');
    await rename(user, '3');

    const model = await latest(
      environment,
      'DeploymentSettingModalModelUpdateMutation',
    );
    act(() => {
      environment.mock.nextValue(model, {
        data: null,
        errors: [{ message: 'refused' }],
      } as never);
    });

    await act(async () => {});
    expect(onRequestClose).not.toHaveBeenCalled();
    expect(
      environment.mock
        .getAllOperations()
        .map((operation) => operation.request.node.params.name),
    ).not.toContain('DeploymentSettingModalUpdateMutation');
  });

  it('renames a general deployment through the deployment API', async () => {
    const user = userEvent.setup();
    const { environment } = renderEdit(null);
    await rename(user);

    const update = await latest(
      environment,
      'DeploymentSettingModalUpdateMutation',
    );
    expect(update.request.variables.input).toEqual({ name: 'new-name' });
  });
});
