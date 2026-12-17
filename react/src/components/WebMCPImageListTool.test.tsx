/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebMCPImageListTool, {
  appsOf,
  createListImagesTool,
  listImages,
  matchesImage,
} from './WebMCPImageListTool';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import { BAIWebMCPProvider, type WebMCPToolDescriptor } from 'backend.ai-ui';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  project: { id: 'p-1', name: 'default' } as {
    id: string;
    name: string;
  } | null,
  fetchLauncherImages: vi.fn(),
}));

vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => mocks.project,
}));
vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({ user_uuid: 'u-1' }),
  useCurrentDomain: () => ({ name: 'default', id: 'd-1' }),
}));
vi.mock('../helper/launcherImages', () => ({
  launcherImagesQueryOptions: (
    _env: unknown,
    domainId: string,
    projectId: string | undefined,
  ) => ({
    queryKey: ['launcherImages', domainId, projectId],
    queryFn: () => mocks.fetchLauncherImages(domainId, projectId),
  }),
}));

const SERVICE_PORTS = {
  key: 'ai.backend.service-ports',
  value: 'jupyter:http:8081,vscode:http:8180,jupyter:http:8082',
};

const node = (
  namespace: string,
  tag: string,
  {
    architecture = 'x86_64',
    labels = [SERVICE_PORTS],
  }: {
    architecture?: string;
    labels?: Array<{ key: string; value: string }>;
  } = {},
) => ({
  id: `${namespace}:${tag}@${architecture}`,
  name: `cr.backend.ai/${namespace}:${tag}`,
  registry: 'cr.backend.ai',
  namespace,
  tag,
  architecture,
  base_image_name: namespace.split('/').pop() ?? namespace,
  version: tag.split('-')[0],
  tags: [{ key: 'python', value: '3.11' }],
  labels,
  resource_limits: [{ key: 'mem', min: '1g', max: null }],
  supported_accelerators: ['cuda'],
});

const customized = (namespace: string, owner: string) =>
  node(namespace, 'customized_abc', {
    labels: [
      { key: 'ai.backend.customized-image.name', value: 'mine' },
      { key: 'ai.backend.customized-image.owner', value: owner },
    ],
  });

const NODES = [
  node('stable/python', '3.9-ubuntu20.04'),
  node('stable/python', '3.11-ubuntu22.04', { architecture: 'aarch64' }),
  node('stable/python', '3.11-ubuntu22.04'),
  node('stable/secret', '1.0', {
    labels: [{ key: 'ai.backend.features', value: 'private uid-match' }],
  }),
];

const ME = { userId: 'u-1', projectId: 'p-1' };

describe('matchesImage', () => {
  it('needs every keyword word in the image path or tag, in any spelling of the architecture', () => {
    const python311 = node('stable/python', '3.11-ubuntu22.04');
    expect(matchesImage(python311, { keyword: 'python:3.11' })).toBe(true);
    expect(matchesImage(python311, { keyword: 'PYTHON ubuntu' })).toBe(true);
    expect(matchesImage(python311, { keyword: 'python 3.9' })).toBe(false);
    expect(matchesImage(python311, { architecture: 'AMD64' })).toBe(true);
    expect(matchesImage(python311, { architecture: 'arm64' })).toBe(false);
    expect(matchesImage(python311, {})).toBe(true);
  });

  it('does not match a word that only the registry host holds', () => {
    expect(
      matchesImage(node('stable/python', '3.11'), { keyword: 'backend' }),
    ).toBe(false);
  });
});

describe('appsOf', () => {
  it('reads the app names from the service-ports label, once each', () => {
    expect(appsOf(SERVICE_PORTS.value)).toEqual(['jupyter', 'vscode']);
    expect(appsOf(undefined)).toEqual([]);
  });
});

describe('listImages', () => {
  it('lists each image with the fields a launch needs, newest tag first, in the form bai_prepare_session takes', () => {
    const result = listImages(NODES, ME);
    expect(result.images.map((listed) => listed.image)).toEqual([
      'cr.backend.ai/stable/python:3.11-ubuntu22.04@aarch64',
      'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
      'cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64',
    ]);
    expect(result.images[1]).toEqual({
      image: 'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
      name: 'python',
      tag: '3.11-ubuntu22.04',
      architecture: 'x86_64',
      apps: ['jupyter', 'vscode'],
      versions: { python: '3.11' },
      accelerators: ['cuda'],
      resourceLimits: { mem: { min: '1g', max: '' } },
    });
    // The private image is left out, as the launcher does.
    expect(result).toMatchObject({ total: 3, truncated: false });
  });

  it("keeps the user's own and the project's customized images, never another user's", () => {
    const result = listImages(
      [
        customized('custom/mine', 'user:u-1'),
        customized('custom/team', 'project:p-1'),
        customized('custom/theirs', 'user:u-2'),
        node('custom/unowned', 'customized_x', {
          labels: [{ key: 'ai.backend.customized-image.name', value: 'x' }],
        }),
      ],
      ME,
    );
    expect(result.images.map((listed) => listed.name)).toEqual([
      'mine',
      'team',
    ]);
  });

  it('reports truncation when the limit cuts the list', () => {
    expect(listImages(NODES, { limit: 1, ...ME })).toMatchObject({
      total: 3,
      truncated: true,
    });
  });
});

describe('createListImagesTool', () => {
  it('fetches the images only when called, with the project, and keeps the keyword matches', async () => {
    const fetchImages = vi.fn(async () => NODES);
    const tool = createListImagesTool(ME, fetchImages);
    expect(fetchImages).not.toHaveBeenCalled();
    const result = (await tool.execute({ keyword: '3.9' })) as {
      images: Array<{ tag: string }>;
    };
    expect(fetchImages).toHaveBeenCalledWith('p-1');
    expect(result.images.map((image) => image.tag)).toEqual([
      '3.9-ubuntu20.04',
    ]);
  });

  it('answers no_project without a query when no project is selected', async () => {
    const fetchImages = vi.fn();
    const tool = createListImagesTool(
      { userId: 'u-1', projectId: null },
      fetchImages,
    );
    expect(await tool.execute({})).toMatchObject({
      error: { code: 'no_project' },
    });
    expect(fetchImages).not.toHaveBeenCalled();
  });

  it('rejects when the query fails, for useWebMCPTool to report', async () => {
    const tool = createListImagesTool(ME, async () => {
      throw new Error('network down');
    });
    await expect(tool.execute({})).rejects.toThrow('network down');
  });
});

describe('WebMCPImageListTool', () => {
  const registerTool =
    vi.fn<
      (tool: WebMCPToolDescriptor, options: { signal: AbortSignal }) => void
    >();

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.project = { id: 'p-1', name: 'default' };
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      get: () => ({ registerTool }),
    });
  });

  afterEach(() => {
    delete (document as { modelContext?: unknown }).modelContext;
  });

  it('registers bai_list_images and reads the launcher images of the current domain and project when called', async () => {
    mocks.fetchLauncherImages.mockResolvedValue([
      node('stable/python', '3.11'),
    ]);
    const environment = createMockEnvironment();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <BAIWebMCPProvider enabled>
            <WebMCPImageListTool />
          </BAIWebMCPProvider>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(registerTool).toHaveBeenCalled());
    const tool = registerTool.mock.calls[0][0];
    expect(tool.name).toBe('bai_list_images');
    expect(mocks.fetchLauncherImages).not.toHaveBeenCalled();

    const result = (await tool.execute({ keyword: 'python' })) as {
      images: Array<{ image: string; apps: Array<string> }>;
    };
    expect(mocks.fetchLauncherImages).toHaveBeenCalledWith('d-1', 'p-1');
    expect(result).toMatchObject({
      images: [
        {
          image: 'cr.backend.ai/stable/python:3.11@x86_64',
          apps: ['jupyter', 'vscode'],
        },
      ],
    });
  });

  it('reports an error, not an empty list, when the images cannot be read', async () => {
    mocks.fetchLauncherImages.mockRejectedValue(new Error('network down'));
    const environment = createMockEnvironment();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <BAIWebMCPProvider enabled>
            <WebMCPImageListTool />
          </BAIWebMCPProvider>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(registerTool).toHaveBeenCalled());
    expect(await registerTool.mock.calls[0][0].execute({})).toMatchObject({
      error: { code: 'execution_failed' },
    });
  });
});
