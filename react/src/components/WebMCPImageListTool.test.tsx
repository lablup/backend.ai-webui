/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebMCPImageListTool, {
  appsOf,
  createListImagesTool,
  imageFilterOf,
  listImages,
} from './WebMCPImageListTool';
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
}));

vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => mocks.project,
}));

const node = (
  namespace: string,
  tag: string,
  {
    architecture = 'x86_64',
    labels = [
      {
        key: 'ai.backend.service-ports',
        value: 'jupyter:http:8081,vscode:http:8180,jupyter:http:8082',
      },
    ],
  }: {
    architecture?: string;
    labels?: Array<{ key: string; value: string }>;
  } = {},
) => ({
  id: `${namespace}:${tag}@${architecture}`,
  identity: {
    canonicalName: `cr.backend.ai/${namespace}:${tag}`,
    namespace,
    architecture,
  },
  metadata: {
    sizeBytes: 1024,
    lastUsedAt: null,
    tags: [{ key: 'python', value: '3.11' }],
    labels,
  },
  requirements: {
    supportedAccelerators: ['cuda'],
    resourceLimits: [{ key: 'mem', min: '1g', max: '' }],
  },
  customized: false,
});

const NODES = [
  node('stable/python', '3.9-ubuntu20.04'),
  node('stable/python', '3.11-ubuntu22.04', { architecture: 'aarch64' }),
  node('stable/python', '3.11-ubuntu22.04'),
  node('stable/secret', '1.0', {
    labels: [{ key: 'ai.backend.features', value: 'private uid-match' }],
  }),
];

describe('imageFilterOf', () => {
  it('asks for alive images whose path or tag holds every keyword word, by architecture alias', () => {
    expect(
      imageFilterOf({ keyword: 'python 3.11', architecture: 'AMD64' }),
    ).toEqual({
      status: { equals: 'ALIVE' },
      architecture: { iEquals: 'x86_64' },
      AND: [
        {
          OR: [
            { image: { iContains: 'python' } },
            { tag: { iContains: 'python' } },
          ],
        },
        {
          OR: [
            { image: { iContains: '3.11' } },
            { tag: { iContains: '3.11' } },
          ],
        },
      ],
    });
    expect(imageFilterOf({})).toEqual({ status: { equals: 'ALIVE' } });
  });
});

describe('appsOf', () => {
  it('reads the app names from the service-ports label, once each', () => {
    expect(
      appsOf('jupyter:http:8081,vscode:http:8180,jupyter:http:8082'),
    ).toEqual(['jupyter', 'vscode']);
    expect(appsOf(undefined)).toEqual([]);
  });
});

describe('listImages', () => {
  it('lists the image with the fields a launch needs, newest tag first, in the form bai_prepare_session takes', () => {
    const result = listImages(NODES, { count: NODES.length });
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
      sizeBytes: 1024,
      lastUsedAt: null,
      customized: false,
    });
    // The private image is left out, as the launcher does.
    expect(result).toMatchObject({ total: 3, truncated: false });
  });

  it('reports truncation when the limit or the fetched page cuts the list', () => {
    expect(listImages(NODES, { count: 4, limit: 1 })).toMatchObject({
      total: 3,
      truncated: true,
    });
    expect(listImages(NODES, { count: 150 })).toMatchObject({
      total: 149,
      truncated: true,
    });
  });
});

describe('createListImagesTool', () => {
  it('fetches the images only when called, with the server filter', async () => {
    const fetchImages = vi.fn(async () => ({ nodes: NODES, count: 4 }));
    const tool = createListImagesTool(fetchImages);
    expect(fetchImages).not.toHaveBeenCalled();
    await tool.execute({ keyword: 'python' });
    expect(fetchImages).toHaveBeenCalledWith(
      imageFilterOf({ keyword: 'python' }),
    );
  });

  it('rejects when the query fails, for useWebMCPTool to report', async () => {
    const tool = createListImagesTool(async () => {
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

  const renderTool = () => {
    const environment = createMockEnvironment();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <BAIWebMCPProvider enabled>
          <WebMCPImageListTool />
        </BAIWebMCPProvider>
      </RelayEnvironmentProvider>,
    );
    return environment;
  };

  const registeredTool = async () => {
    await waitFor(() => expect(registerTool).toHaveBeenCalled());
    return registerTool.mock.calls[0][0];
  };

  it('registers bai_list_images and reads scopedImagesV2 over the current project and public registries', async () => {
    const environment = renderTool();
    const tool = await registeredTool();
    expect(tool.name).toBe('bai_list_images');
    expect(environment.mock.getAllOperations()).toHaveLength(0);

    const pending = tool.execute({ keyword: 'python' }) as Promise<{
      images: Array<{ image: string; apps: Array<string> }>;
    }>;
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables).toEqual({
      scope: { project: [{ value: 'p-1' }], public: true },
      filter: imageFilterOf({ keyword: 'python' }),
      limit: 100,
    });
    environment.mock.resolve(operation, {
      data: {
        scopedImagesV2: {
          count: 1,
          edges: [{ node: node('stable/python', '3.11') }],
        },
      },
    });
    expect(await pending).toMatchObject({
      images: [
        {
          image: 'cr.backend.ai/stable/python:3.11@x86_64',
          apps: ['jupyter', 'vscode'],
        },
      ],
    });
  });

  it('answers an empty list without a query when no project is selected', async () => {
    mocks.project = null;
    const environment = renderTool();
    const tool = await registeredTool();
    expect(await tool.execute({})).toMatchObject({ images: [], total: 0 });
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
