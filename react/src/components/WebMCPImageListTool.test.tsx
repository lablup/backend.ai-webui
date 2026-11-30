/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebMCPImageListTool, {
  createListImagesTool,
  listImages,
  type ListedImageSource,
} from './WebMCPImageListTool';
import { render, waitFor } from '@testing-library/react';
import { BAIWebMCPProvider, type WebMCPToolDescriptor } from 'backend.ai-ui';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ showNonInstalledImages: false }));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({
    showNonInstalledImages: mocks.showNonInstalledImages,
  }),
}));

const image = (
  namespace: string,
  tag: string,
  extra: Partial<ListedImageSource> = {},
): ListedImageSource => ({
  registry: 'cr.backend.ai',
  namespace,
  tag,
  architecture: 'x86_64',
  installed: true,
  labels: [],
  ...extra,
});

const IMAGES = [
  image('stable/python', '3.9-ubuntu20.04'),
  image('stable/python', '3.11-ubuntu22.04'),
  image('stable/python', '3.11-ubuntu22.04', { architecture: 'aarch64' }),
  image('stable/vllm', '0.9.1-cuda12.4'),
  image('stable/r-base', '4.3'),
  image('stable/secret', '1.0', {
    labels: [{ key: 'ai.backend.features', value: 'private uid-match' }],
  }),
];

describe('listImages', () => {
  it('lists the images matching every keyword word, newest tag first, in the form bai_prepare_session takes', () => {
    expect(listImages(IMAGES, { keyword: 'Python 22.04' }).images).toEqual([
      {
        image: 'cr.backend.ai/stable/python:3.11-ubuntu22.04@aarch64',
        name: 'python',
        tag: '3.11-ubuntu22.04',
        architecture: 'aarch64',
        installed: true,
      },
      {
        image: 'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
        name: 'python',
        tag: '3.11-ubuntu22.04',
        architecture: 'x86_64',
        installed: true,
      },
    ]);
  });

  it('matches keywords against namespace and tag only, not the registry host or architecture', () => {
    expect(
      listImages(IMAGES, { keyword: 'r' }).images.map((listed) => listed.name),
    ).toEqual(['r-base']);
  });

  it('narrows by architecture, accepting common aliases, and leaves private images out', () => {
    const result = listImages(IMAGES, { architecture: 'AMD64' });
    expect(result.images.map((listed) => listed.image)).toEqual([
      'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
      'cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64',
      'cr.backend.ai/stable/r-base:4.3@x86_64',
      'cr.backend.ai/stable/vllm:0.9.1-cuda12.4@x86_64',
    ]);
    expect(
      listImages(IMAGES, { architecture: 'arm64' }).images.map(
        (listed) => listed.architecture,
      ),
    ).toEqual(['aarch64']);
  });

  it('leaves out images without an architecture, which have no exact name to pass on', () => {
    expect(
      listImages([image('stable/python', '3.11', { architecture: null })], {})
        .images,
    ).toEqual([]);
  });

  it('reports the total and truncation when the limit cuts the list', () => {
    const result = listImages(IMAGES, { limit: 1 });
    expect(result.images).toHaveLength(1);
    expect(result).toMatchObject({ total: 5, truncated: true });
  });
});

describe('createListImagesTool', () => {
  it('fetches the images only when called', async () => {
    const fetchImages = vi.fn(async () => IMAGES);
    const tool = createListImagesTool(fetchImages);
    expect(fetchImages).not.toHaveBeenCalled();
    const result = (await tool.execute({ keyword: 'vllm' })) as {
      images: Array<{ image: string }>;
    };
    expect(fetchImages).toHaveBeenCalledTimes(1);
    expect(result.images.map((listed) => listed.image)).toEqual([
      'cr.backend.ai/stable/vllm:0.9.1-cuda12.4@x86_64',
    ]);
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
    mocks.showNonInstalledImages = false;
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

  it.each([
    [false, { installed: true }],
    [true, { installed: null }],
  ])(
    'registers bai_list_images and queries the launcher image list (showNonInstalledImages=%s)',
    async (showNonInstalledImages, variables) => {
      mocks.showNonInstalledImages = showNonInstalledImages;
      const environment = renderTool();
      const tool = await registeredTool();
      expect(tool.name).toBe('bai_list_images');
      expect(environment.mock.getAllOperations()).toHaveLength(0);

      const pending = tool.execute({ keyword: 'python' }) as Promise<{
        images: Array<{ image: string }>;
      }>;
      await waitFor(() =>
        expect(environment.mock.getAllOperations()).toHaveLength(1),
      );
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.variables).toEqual(variables);
      environment.mock.resolve(operation, {
        data: {
          images: [
            { id: 'i-1', ...image('stable/python', '3.11') },
            { id: 'i-2', ...image('stable/vllm', '0.9.1') },
          ],
        },
      });
      expect((await pending).images.map((listed) => listed.image)).toEqual([
        'cr.backend.ai/stable/python:3.11@x86_64',
      ]);
    },
  );
});
