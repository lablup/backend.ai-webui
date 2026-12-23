/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { VFolderDeployModalQuery } from '../__generated__/VFolderDeployModalQuery.graphql';
import VFolderDeployModal, { VFolderDeployQuery } from './VFolderDeployModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { loadQuery, RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3410).
 *
 * A deployment is always created inside one project, and every surface that
 * can reach this modal is itself project-scoped, so `project` is a required
 * non-null prop and the modal renders no project selector of its own. These
 * tests exercise external behavior only: rendered output and mutation
 * variables.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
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

// Preset detail modal drags in its own fragment; irrelevant to the contract.
vi.mock('./DeploymentPresetDetailModal', () => ({
  default: () => null,
}));

// Stub the resource-group select, which fetches its own data.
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
          disabled: props.isDisabled,
          // Surfaced so a test can assert which project scopes the options.
          'data-project-ids': JSON.stringify(props.scope?.projectIds),
          onClick: () => props.onChange?.(RESOURCE_GROUP_ID),
        },
        'select-resource-group',
      ),
  };
});

const RESOURCE_GROUP_ID = 'rg-a-0000';
const PRESET_ID = 'preset-0000';
const FOLDER_NAME = 'my-model-folder';

const PAGE_PROJECT = {
  id: 'page-project-id',
  name: 'page-project-name',
};

const VLLM_PRESET = {
  id: 'preset-global',
  entityId: PRESET_ID,
  name: 'mock-preset',
  runtimeVariantId: 'vllm-id',
  runtimeVariant: { id: 'vllm-global', name: 'vllm' },
};

// jsdom has none; the selects scroll the highlighted option into view.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const VARIANT = { id: 'variant-global', entityId: 'vllm-id', name: 'vllm' };

const renderModal = (presets = [VLLM_PRESET]) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const onClose = vi.fn();
  // Mirrors the opener: the query is started in the click event and the modal
  // receives only the resulting reference (render-as-you-fetch).
  const queryRef = loadQuery<VFolderDeployModalQuery>(
    environment,
    VFolderDeployQuery,
    { vfolderId: 'vf-0000', projectId: PAGE_PROJECT.id },
    { fetchPolicy: 'store-and-network' },
  );
  // `loadQuery` hits the mock network before the operation is registered as
  // pending, so `queueOperationResolver` would never see it — resolve the
  // already-started request explicitly instead.
  environment.mock.resolveMostRecentOperation((operation) =>
    MockPayloadGenerator.generate(operation, {
      VFolder: () => ({
        id: 'vf-global',
        entityId: 'vf-0000',
        name: FOLDER_NAME,
      }),
      DeploymentRevisionPresetPage: () => ({ items: presets }),
      ResourceGroup: () => ({
        entityId: RESOURCE_GROUP_ID,
        name: 'rg-a',
        isDefault: true,
      }),
    }),
  );
  // What the preset and runtime selects ask for, as often as they ask.
  for (let i = 0; i < 12; i += 1) {
    environment.mock.queueOperationResolver((operation) =>
      operation.request.node.params.name.includes('Select')
        ? MockPayloadGenerator.generate(operation, {
            RuntimeVariantPage: () => ({ totalCount: 1, items: [VARIANT] }),
            RuntimeVariant: () => VARIANT,
            DeploymentRevisionPresetPage: () => ({
              totalCount: 1,
              items: [VLLM_PRESET],
            }),
          })
        : null,
    );
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <>
        <Suspense fallback={null}>
          <VFolderDeployModal
            open
            project={PAGE_PROJECT}
            vfolderId="vf-0000"
            queryRef={queryRef}
            onClose={onClose}
          />
        </Suspense>
      </>
    </RelayEnvironmentProvider>,
  );
  return { environment, onClose };
};

describe('VFolderDeployModal project prop contract (ADR-0001)', () => {
  it('renders no project selector — the target project comes from the prop', async () => {
    renderModal();

    await waitFor(() => {
      expect(
        screen.getByTestId('mock-resource-group-select'),
      ).toBeInTheDocument();
    });
    expect(screen.queryByTestId('mock-project-select')).not.toBeInTheDocument();
    expect(
      screen.queryByText('data.folders.TargetProject'),
    ).not.toBeInTheDocument();
  });

  it('scopes the resource-group options to the passed project', async () => {
    renderModal();

    const resourceGroupSelect = await screen.findByTestId(
      'mock-resource-group-select',
    );
    expect(resourceGroupSelect).toHaveAttribute(
      'data-project-ids',
      JSON.stringify([PAGE_PROJECT.id]),
    );
    expect(resourceGroupSelect).toBeEnabled();
  });

  it('starts the deployment name as the folder name', async () => {
    renderModal();

    expect(await screen.findByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
  });

  it('creates the deployment in the passed project with the folder mounted', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal();

    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    await waitFor(() => {
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.node.params.name).toBe(
        'VFolderDeployModalMutation',
      );
    });
    const { input } =
      environment.mock.getMostRecentOperation().request.variables;
    // The mutation carries exactly the project the page passed in — never an
    // ambient one, and never one derived from the folder's ownership.
    expect(input.projectId).toBe(PAGE_PROJECT.id);
    expect(input.resourceGroupId).toBe(RESOURCE_GROUP_ID);
    expect(input.name).toBe(FOLDER_NAME);
    expect(input.initialRevision).toEqual({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
      modelMountConfig: { vfolderId: 'vf-0000' },
    });
  });

  it('passes over a preset of a general deployment runtime', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal([
      {
        id: 'custom-preset-global',
        entityId: 'custom-preset',
        name: 'custom-preset',
        runtimeVariantId: 'custom-id',
        runtimeVariant: { id: 'custom-global', name: 'custom' },
      },
      VLLM_PRESET,
    ]);

    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision,
    ).toMatchObject({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
    });
  });
});

describe('VFolderDeployModal permission refusal', () => {
  const refuse = async (code: string, message: string) => {
    const user = userEvent.setup();
    const { environment, onClose } = renderModal();
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    await user.click(screen.getByRole('button', { name: 'modelStore.Deploy' }));
    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    const operation = environment.mock.getMostRecentOperation();
    act(() => {
      environment.mock.nextValue(operation, {
        data: null,
        errors: [{ message, extensions: { code } }],
      } as never);
    });
    return { onClose };
  };

  it('keeps the dialog and says the image is not permitted', async () => {
    const { onClose } = await refuse('image_create_forbidden', 'Forbidden');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'forbidden.CannotCreateDeployment forbidden.ImageDeployment',
    );
    expect(screen.getByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the dialog for a failure other than a permission refusal', async () => {
    const { onClose } = await refuse(
      'deployment_create_conflict',
      'name already taken',
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'name already taken (deployment_create_conflict)',
    );
    expect(screen.getByDisplayValue(FOLDER_NAME)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows the server's message and code for an unknown code", async () => {
    await refuse('widget_create_forbidden', 'no widgets for you');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'no widgets for you (widget_create_forbidden)',
    );
  });
});

describe('VFolderDeployModal with only non-model presets listed', () => {
  it('lets a runtime and its preset be picked, and deploys nothing before', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal([
      {
        id: 'custom-preset-global',
        entityId: 'custom-preset',
        name: 'custom-preset',
        runtimeVariantId: 'custom-id',
        runtimeVariant: { id: 'custom-global', name: 'custom' },
      },
    ]);
    await user.click(await screen.findByTestId('mock-resource-group-select'));
    const deploy = screen.getByRole('button', { name: 'modelStore.Deploy' });
    const preset = () =>
      screen.getByRole('combobox', { name: 'modelStore.Preset' });
    expect(deploy).toHaveAttribute('aria-disabled', 'true');
    expect(preset()).toHaveAttribute('aria-disabled', 'true');

    await user.click(
      screen.getByRole('combobox', { name: 'deployment.RuntimeVariant' }),
    );
    await user.click(await screen.findByRole('option', { name: /vllm/ }));
    expect(deploy).toHaveAttribute('aria-disabled', 'true');
    await user.click(preset());
    await user.click(
      await screen.findByRole('option', { name: /mock-preset/ }),
    );
    await user.click(deploy);

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('VFolderDeployModalMutation');
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .initialRevision,
    ).toMatchObject({
      revisionPresetId: PRESET_ID,
      runtimeVariantId: 'vllm-id',
    });
  });
});
