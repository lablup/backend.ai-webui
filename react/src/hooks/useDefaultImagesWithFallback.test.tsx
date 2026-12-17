/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import {
  useDefaultFileBrowserImageWithFallback,
  useResolveImageReference,
} from './useDefaultImagesWithFallback';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./index', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./index')>()),
  useCurrentDomain: () => ({ name: 'default', id: 'domain-id' }),
}));
vi.mock('./useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project' }),
}));
vi.mock('./useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({}),
}));

const image = (
  tag: string,
  architecture: string,
  labels: Array<{ key: string; value: string }> = [],
) => ({
  id: `node-${tag}-${architecture}`,
  entityId: `id-${tag}-${architecture}`,
  name: `cr.backend.ai/stable/python:${tag}`,
  registryHost: 'cr.backend.ai',
  image: 'stable/python',
  tag,
  architecture,
  accelerators: [],
  labels,
  resourceLimits: [],
});

const render = (images: ReturnType<typeof image>[]) => {
  const environment = createMockEnvironment();
  const resolve = (
    operation: Parameters<typeof MockPayloadGenerator.generate>[0],
  ) =>
    MockPayloadGenerator.generate(operation, {
      ImagePage: () => ({ items: images, totalCount: images.length }),
      ContainerRegistryNamespacePage: () => ({ items: [], totalCount: 0 }),
    });
  for (let i = 0; i < 4; i++) {
    environment.mock.queueOperationResolver((operation) => resolve(operation));
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </RelayEnvironmentProvider>
  );
  return wrapper;
};

describe('useResolveImageReference', () => {
  it('resolves a reference without a tag to the latest version', async () => {
    const wrapper = render([
      image('3.9-ubuntu20.04', 'x86_64'),
      image('3.11-ubuntu22.04', 'x86_64'),
    ]);
    const { result } = renderHook(() => useResolveImageReference(), {
      wrapper,
    });
    await expect(result.current('cr.backend.ai/stable/python')).resolves.toBe(
      'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
    );
  });

  it('resolves a reference with a tag but no architecture', async () => {
    const wrapper = render([
      image('3.9-ubuntu20.04', 'x86_64'),
      image('3.9-ubuntu20.04', 'aarch64'),
    ]);
    const { result } = renderHook(() => useResolveImageReference(), {
      wrapper,
    });
    await expect(
      result.current('cr.backend.ai/stable/python:3.9-ubuntu20.04'),
    ).resolves.toBe('cr.backend.ai/stable/python:3.9-ubuntu20.04@aarch64');
  });

  it('keeps a fully qualified reference without a lookup', async () => {
    const wrapper = render([]);
    const { result } = renderHook(() => useResolveImageReference(), {
      wrapper,
    });
    await expect(
      result.current('cr.backend.ai/stable/python:3.9@x86_64'),
    ).resolves.toBe('cr.backend.ai/stable/python:3.9@x86_64');
  });
});

describe('useDefaultFileBrowserImageWithFallback', () => {
  it('picks the image whose labels name a file browser service', async () => {
    const wrapper = render([
      image('3.9', 'x86_64'),
      image('latest', 'x86_64', [
        { key: 'ai.backend.service-ports', value: 'filebrowser:http:8080' },
      ]),
    ]);
    const { result } = renderHook(
      () => useDefaultFileBrowserImageWithFallback(),
      {
        wrapper,
      },
    );
    await waitFor(() =>
      expect(result.current).toBe('cr.backend.ai/stable/python:latest@x86_64'),
    );
  });
});
