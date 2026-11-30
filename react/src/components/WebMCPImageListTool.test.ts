/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  createListImagesTool,
  listImages,
  type ListedImageSource,
} from './WebMCPImageListTool';
import { describe, expect, it } from 'vitest';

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

  it('narrows by architecture and leaves private images out, as the launcher does', () => {
    const result = listImages(IMAGES, { architecture: 'x86_64' });
    expect(result.images.map((listed) => listed.image)).toEqual([
      'cr.backend.ai/stable/python:3.11-ubuntu22.04@x86_64',
      'cr.backend.ai/stable/python:3.9-ubuntu20.04@x86_64',
      'cr.backend.ai/stable/vllm:0.9.1-cuda12.4@x86_64',
    ]);
    expect(result.total).toBe(3);
  });

  it('reports the total and truncation when the limit cuts the list', () => {
    const result = listImages(IMAGES, { limit: 1 });
    expect(result.images).toHaveLength(1);
    expect(result).toMatchObject({ total: 4, truncated: true });
  });
});

describe('createListImagesTool', () => {
  it('fetches the images only when called', async () => {
    let calls = 0;
    const tool = createListImagesTool(async () => {
      calls += 1;
      return IMAGES;
    });
    expect(calls).toBe(0);
    const result = (await tool.execute({ keyword: 'vllm' })) as {
      images: Array<{ image: string }>;
    };
    expect(calls).toBe(1);
    expect(result.images.map((listed) => listed.image)).toEqual([
      'cr.backend.ai/stable/vllm:0.9.1-cuda12.4@x86_64',
    ]);
  });

  it('returns images_unavailable when the query fails', async () => {
    const tool = createListImagesTool(async () => {
      throw new Error('network down');
    });
    expect(await tool.execute({})).toMatchObject({
      error: { code: 'images_unavailable' },
    });
  });
});
