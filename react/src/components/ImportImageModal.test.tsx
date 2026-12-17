/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import ImportImageModal from './ImportImageModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

/**
 * Behavioural tests of the image import: a reference is read against the
 * registered namespaces, scanned through the namespace it names, and a
 * registry that is not registered is added server first, namespace second.
 */

const mockScanRequest = vi.fn();
const mockEnableRequest = vi.fn();
const mockMessageSuccess = vi.fn();
const mockMessageError = vi.fn();

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string, options?: Record<string, any>) =>
        options && 'count' in options ? `${key}:${options.count}` : key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

// The domain write behind "Enable Registry" is recorded and always succeeds.
vi.mock('react-relay', async (importOriginal) => {
  const originalModule = await importOriginal<any>();
  return {
    ...originalModule,
    ...originalModule.default,
    useMutation: () => [
      (config: any) => {
        mockEnableRequest(config.variables);
        Promise.resolve().then(() => config.onCompleted({}, null));
      },
      false,
    ],
  };
});

vi.mock('../hooks/useScanImage', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useScanImage')>();
  return {
    ...originalModule,
    useScanContainerRegistryNamespace: () => mockScanRequest,
  };
});

vi.mock('../hooks/usePainKiller', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/usePainKiller')>();
  return {
    ...originalModule,
    usePainKiller: () => ({ relieve: (title: string) => title }),
  };
});

vi.mock('../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentScope: () => ({ domainId: 'domain-uuid' }),
  };
});

vi.mock('../app-shim', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: {
          success: mockMessageSuccess,
          error: mockMessageError,
          info: vi.fn(),
          warning: vi.fn(),
          loading: vi.fn(),
          open: vi.fn(),
          destroy: vi.fn(),
        },
        modal: { confirm: vi.fn() },
      }),
    },
  };
});

// The server and namespace modals have their own tests. The stubs record the
// props they are handed and fire `onOk`, the contract the import depends on.
const mockServerModalProps = vi.fn();
const mockNamespaceModalProps = vi.fn();

vi.mock('./ContainerRegistryServerModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) => {
      mockServerModalProps(props);
      return props.open
        ? React.createElement(
            'button',
            {
              type: 'button',
              'data-testid': 'mock-server-modal',
              onClick: () =>
                props.onOk('create', { entityId: 'server-created' }),
            },
            'create-server',
          )
        : null;
    },
  };
});

vi.mock('./ContainerRegistryNamespaceModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) => {
      mockNamespaceModalProps(props);
      return props.open
        ? React.createElement(
            'button',
            {
              type: 'button',
              'data-testid': 'mock-namespace-modal',
              onClick: () =>
                props.onOk('create', {
                  entityId: 'namespace-created',
                  registryId: props.initialValues?.registryId,
                  namespace: props.initialValues?.namespace,
                }),
            },
            'create-namespace',
          )
        : null;
    },
  };
});

type NamespaceShape = {
  entityId: string;
  registryId: string;
  registryName: string;
  namespace: string;
  url: string;
};

const REGISTRY: NamespaceShape = {
  entityId: 'ns-1',
  registryId: 'server-1',
  registryName: 'cr.backend.ai',
  namespace: 'stable',
  url: 'https://cr.backend.ai',
};

const NGC_REGISTRY: NamespaceShape = {
  entityId: 'ns-2',
  registryId: 'server-2',
  registryName: 'nvcr.io',
  namespace: 'nvidia',
  url: 'https://nvcr.io',
};

/** The host is registered under `team-a` only; its URL is not `https://{host}`. */
const MIRROR_REGISTRY: NamespaceShape = {
  entityId: 'ns-3',
  registryId: 'server-3',
  registryName: 'mirror.example.com',
  namespace: 'team-a',
  url: 'https://mirror.example.com:5000/v2',
};

const PYTHON = 'cr.backend.ai/stable/python:3.9-ubuntu20.04';
const PYTORCH = 'nvcr.io/nvidia/pytorch:25.01-py3';
const MIRRORED = 'mirror.example.com/team-b/python:3.12';

/** Queue one answer of the registry query; call again to stage a refetch. */
const queueRegistries = (
  environment: ReturnType<typeof createMockEnvironment>,
  namespaces: Array<NamespaceShape>,
  /** The namespace ids related to the domain; omitting it relates every namespace. */
  enabledNamespaceIds?: Array<string>,
) => {
  const enabled = enabledNamespaceIds ?? namespaces.map((ns) => ns.entityId);
  environment.mock.queueOperationResolver(() => ({
    data: {
      adminContainerRegistryNamespaces: {
        totalCount: namespaces.length,
        items: namespaces.map((ns) => ({
          id: `id-${ns.entityId}`,
          entityId: ns.entityId,
          registryId: ns.registryId,
          namespace: ns.namespace,
          registry: {
            registryName: ns.registryName,
            url: ns.url,
            type: 'harbor2',
          },
        })),
      },
      adminDomainContainerRegistries: {
        totalCount: enabled.length,
        items: enabled.map((containerRegistryId) => ({
          containerRegistryId,
        })),
      },
    },
  }));
};

const renderModal = (
  namespaces: Array<NamespaceShape> = [REGISTRY, NGC_REGISTRY],
  enabledNamespaceIds?: Array<string>,
) => {
  const environment = createMockEnvironment();
  queueRegistries(environment, namespaces, enabledNamespaceIds);
  const onRequestClose = vi.fn();
  const onAdded = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false, refetchOnWindowFocus: false },
          },
        })
      }
    >
      <RelayEnvironmentProvider environment={environment}>
        <ImportImageModal
          open
          onRequestClose={onRequestClose}
          onAdded={onAdded}
        />
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { environment, onRequestClose, onAdded };
};

const typeReferences = async (value: string) => {
  const textArea = await screen.findByLabelText(
    'environment.ImportImageReferences',
  );
  fireEvent.change(textArea, { target: { value } });
  return textArea as HTMLTextAreaElement;
};

const importButton = () =>
  screen.getByRole('button', { name: 'environment.ImportImage' });
const retryButton = () =>
  screen.getByRole('button', { name: 'environment.ImportImageRetryFailed' });
const addRegistryButton = () =>
  screen.getByRole('button', { name: 'registry.AddRegistry' });

describe('ImportImageModal', () => {
  beforeEach(() => {
    mockScanRequest.mockReset();
    mockEnableRequest.mockReset();
    mockMessageSuccess.mockReset();
    mockMessageError.mockReset();
    mockServerModalProps.mockReset();
    mockNamespaceModalProps.mockReset();
  });

  it('has no architecture control: the scan input has no architecture', async () => {
    renderModal();
    await typeReferences(PYTHON);

    expect(
      screen.queryByText('environment.Architecture'),
    ).not.toBeInTheDocument();
  });

  it('scans through the namespace the reference names, relative to it', async () => {
    const user = userEvent.setup();
    mockScanRequest.mockResolvedValue({});
    renderModal();
    await typeReferences(PYTHON);
    await waitFor(() =>
      expect(
        screen.getByText(/environment\.ImportImageReady/),
      ).toBeInTheDocument(),
    );

    await user.click(importButton());

    await waitFor(() =>
      expect(mockScanRequest).toHaveBeenCalledWith({
        namespaceId: REGISTRY.entityId,
        reference: 'python:3.9-ubuntu20.04',
        signal: expect.any(AbortSignal),
        pauseWhenHidden: true,
      }),
    );
  });

  it('reads the registries afresh on every open', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const open = (namespaces: Array<NamespaceShape>) => {
      const environment = createMockEnvironment();
      queueRegistries(environment, namespaces);
      return render(
        <QueryClientProvider client={queryClient}>
          <RelayEnvironmentProvider environment={environment}>
            <ImportImageModal open onRequestClose={vi.fn()} />
          </RelayEnvironmentProvider>
        </QueryClientProvider>,
      );
    };

    const first = open([REGISTRY]);
    await typeReferences(PYTORCH);
    await waitFor(() =>
      expect(
        screen.getByText(/environment\.ImportImageRegistryNotRegistered/),
      ).toBeInTheDocument(),
    );
    first.unmount();

    open([REGISTRY, NGC_REGISTRY]);
    await typeReferences(PYTORCH);
    await waitFor(() =>
      expect(
        screen.getByText(/environment\.ImportImageReady/),
      ).toBeInTheDocument(),
    );
  });

  it('warns when the domain does not allow the server and enables it on request', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(
      [REGISTRY, NGC_REGISTRY],
      [REGISTRY.entityId],
    );
    await typeReferences(PYTORCH);

    await waitFor(() =>
      expect(
        screen.getByText('environment.ImportImageRegistryDisabledInDomain'),
      ).toBeInTheDocument(),
    );
    // A warning, not a block: the image still registers, only the list hides it.
    expect(importButton()).not.toHaveAttribute('aria-disabled');

    queueRegistries(
      environment,
      [REGISTRY, NGC_REGISTRY],
      [REGISTRY.entityId, NGC_REGISTRY.entityId],
    );
    await user.click(
      screen.getByRole('button', {
        name: 'environment.ImportImageEnableRegistry',
      }),
    );

    expect(mockEnableRequest).toHaveBeenCalledWith({
      input: {
        domainId: 'domain-uuid',
        containerRegistryId: NGC_REGISTRY.entityId,
      },
    });
    await waitFor(() =>
      expect(
        screen.queryByText('environment.ImportImageRegistryDisabledInDomain'),
      ).not.toBeInTheDocument(),
    );
  });

  it('reports the whole batch, calls onAdded and closes when every line succeeds', async () => {
    const user = userEvent.setup();
    mockScanRequest.mockResolvedValue({});
    const { onAdded, onRequestClose } = renderModal();
    await typeReferences(`${PYTHON}\n${PYTORCH}`);
    await waitFor(() =>
      expect(screen.getAllByText(/environment\.ImportImageReady/)).toHaveLength(
        2,
      ),
    );

    await user.click(importButton());

    await waitFor(() => expect(onAdded).toHaveBeenCalled());
    expect(mockScanRequest).toHaveBeenCalledTimes(2);
    expect(mockMessageSuccess).toHaveBeenCalled();
    expect(onRequestClose).toHaveBeenCalled();
  });

  it('keeps only the failed line retryable after a partial failure', async () => {
    const user = userEvent.setup();
    mockScanRequest
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce({ noImage: 'skipped' });
    const { onRequestClose } = renderModal();
    const textArea = await typeReferences(`${PYTHON}\n${PYTORCH}`);
    await waitFor(() =>
      expect(screen.getAllByText(/environment\.ImportImageReady/)).toHaveLength(
        2,
      ),
    );

    await user.click(importButton());

    await waitFor(() =>
      expect(
        screen.getByText('environment.ImageNotFoundInRegistry'),
      ).toBeInTheDocument(),
    );
    expect(onRequestClose).not.toHaveBeenCalled();
    // The succeeded line moved into the read-only row; the text keeps the failure.
    expect(screen.getByTestId('import-image-added-row')).toHaveTextContent(
      PYTHON,
    );
    expect(textArea).toHaveValue(PYTORCH);
    expect(retryButton()).toBeInTheDocument();
  });

  it('reads a scan that ended FAILED as a failure on the server', async () => {
    const user = userEvent.setup();
    mockScanRequest.mockRejectedValue({ scanState: 'FAILED', failedCount: 1 });
    renderModal();
    await typeReferences(PYTHON);
    await waitFor(() =>
      expect(
        screen.getByText(/environment\.ImportImageReady/),
      ).toBeInTheDocument(),
    );

    await user.click(importButton());

    await waitFor(() =>
      expect(
        screen.getByText('environment.ImportImageScanFailedOnServer'),
      ).toBeInTheDocument(),
    );
  });

  it('reads a scan that wrote no image because it could not be read', async () => {
    const user = userEvent.setup();
    mockScanRequest.mockRejectedValue({ noImage: 'failed' });
    renderModal();
    await typeReferences(PYTHON);
    await waitFor(() =>
      expect(
        screen.getByText(/environment\.ImportImageReady/),
      ).toBeInTheDocument(),
    );

    await user.click(importButton());

    await waitFor(() =>
      expect(
        screen.getByText('environment.ImageScanReadFailed'),
      ).toBeInTheDocument(),
    );
  });

  it('reports an empty field on submit instead of disabling the button', async () => {
    const user = userEvent.setup();
    renderModal();
    await screen.findByLabelText('environment.ImportImageReferences');

    await user.click(importButton());

    expect(
      await screen.findByText('environment.ImportImageReferencesRequired'),
    ).toBeInTheDocument();
    expect(mockScanRequest).not.toHaveBeenCalled();
  });

  it('adds the server first when the host is new, then the namespace', async () => {
    const user = userEvent.setup();
    renderModal([REGISTRY]);
    await typeReferences(PYTORCH);
    await waitFor(() => expect(addRegistryButton()).toBeInTheDocument());

    await user.click(addRegistryButton());

    await user.click(await screen.findByTestId('mock-server-modal'));
    const namespaceStep = await screen.findByTestId('mock-namespace-modal');
    expect(namespaceStep).toBeInTheDocument();
    const lastProps = mockNamespaceModalProps.mock.calls
      .filter(([props]) => props.open)
      .map(([props]) => props)
      .pop();
    expect(lastProps.initialValues).toMatchObject({
      registryId: 'server-created',
      namespace: 'nvidia',
    });
  });

  it('adds only the namespace when the host is registered under another one', async () => {
    const user = userEvent.setup();
    renderModal([MIRROR_REGISTRY]);
    await typeReferences(MIRRORED);
    await waitFor(() => expect(addRegistryButton()).toBeInTheDocument());

    await user.click(addRegistryButton());

    expect(
      await screen.findByTestId('mock-namespace-modal'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('mock-server-modal')).not.toBeInTheDocument();
    const lastProps = mockNamespaceModalProps.mock.calls
      .filter(([props]) => props.open)
      .map(([props]) => props)
      .pop();
    expect(lastProps.initialValues).toMatchObject({
      registryId: MIRROR_REGISTRY.registryId,
      namespace: 'team-b',
    });
  });

  it('enables the server of a namespace created from the modal in the domain', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal([MIRROR_REGISTRY], []);
    await typeReferences(MIRRORED);
    await waitFor(() => expect(addRegistryButton()).toBeInTheDocument());
    queueRegistries(environment, [MIRROR_REGISTRY]);

    await user.click(addRegistryButton());
    await user.click(await screen.findByTestId('mock-namespace-modal'));

    await waitFor(() =>
      expect(mockEnableRequest).toHaveBeenCalledWith({
        input: {
          domainId: 'domain-uuid',
          containerRegistryId: 'namespace-created',
        },
      }),
    );
  });
});
