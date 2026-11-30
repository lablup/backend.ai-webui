/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPImageListToolQuery } from '../__generated__/WebMCPImageListToolQuery.graphql';
import {
  compareImageVersions,
  getImageFullName,
  isPrivateImage,
} from '../helper';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import { useWebMCPTool, webMCPError, type WebMCPTool } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

export interface ListedImageSource {
  registry?: string | null;
  namespace?: string | null;
  tag?: string | null;
  architecture?: string | null;
  installed?: boolean | null;
  labels?: ReadonlyArray<
    | {
        key: string | null | undefined;
        value: string | null | undefined;
      }
    | null
    | undefined
  > | null;
}

export interface ListedImage {
  /** `registry/namespace:tag@architecture`, as `bai_prepare_session` takes it. */
  image: string;
  name: string;
  tag: string;
  architecture: string;
  installed: boolean | null;
}

export const DEFAULT_IMAGE_LIMIT = 20;
export const MAX_IMAGE_LIMIT = 50;

/** The images the launcher's selector offers, newest tag first, narrowed by keyword and architecture. */
export const listImages = (
  images: ReadonlyArray<ListedImageSource | null | undefined>,
  {
    keyword,
    architecture,
    limit = DEFAULT_IMAGE_LIMIT,
  }: { keyword?: string; architecture?: string; limit?: number },
) => {
  const words = _.words(keyword?.toLowerCase() ?? '', /[^\s]+/g);
  const matched = _.compact(images).filter((image) => {
    if (!image.registry || !image.namespace || !image.tag) return false;
    // The launcher hides private images too (`ImageEnvironmentSelectFormItems`).
    if (isPrivateImage(image)) return false;
    if (architecture && image.architecture !== architecture) return false;
    const fullName = getImageFullName(image)?.toLowerCase() ?? '';
    return words.every((word) => fullName.includes(word));
  });
  const sorted = [...matched].sort(
    (a, b) =>
      (a.namespace ?? '').localeCompare(b.namespace ?? '') ||
      compareImageVersions(
        b.tag?.split('-')?.[0] ?? '',
        a.tag?.split('-')?.[0] ?? '',
      ) ||
      (a.tag ?? '').localeCompare(b.tag ?? '') ||
      (a.architecture ?? '').localeCompare(b.architecture ?? ''),
  );
  return {
    images: sorted.slice(0, limit).map((image): ListedImage => ({
      image: getImageFullName(image) as string,
      name: _.last(image.namespace?.split('/')) ?? '',
      tag: image.tag ?? '',
      architecture: image.architecture ?? '',
      installed: image.installed ?? null,
    })),
    total: sorted.length,
    truncated: sorted.length > limit,
  };
};

export const createListImagesTool = (
  fetchImages: () => Promise<
    ReadonlyArray<ListedImageSource | null | undefined>
  >,
): WebMCPTool => ({
  name: 'bai_list_images',
  description:
    'List the container images this user can pick in the session launcher, newest tag first. Narrow with keyword (words matched against "registry/namespace:tag@architecture", e.g. "python" or "vllm 0.9") and architecture (e.g. "x86_64"). Returns { images: [{ image, name, tag, architecture, installed }], total, truncated }. Pass an image value unchanged as bai_prepare_session\'s image; never guess image names.',
  inputSchema: {
    type: 'object',
    properties: {
      keyword: {
        type: 'string',
        maxLength: 200,
        description: 'Words every listed image name must contain.',
      },
      architecture: {
        type: 'string',
        maxLength: 50,
        description:
          'Only images of this architecture, e.g. x86_64 or aarch64.',
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: MAX_IMAGE_LIMIT,
        description: `How many images to return (default ${DEFAULT_IMAGE_LIMIT}).`,
      },
    },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, untrustedContentHint: true },
  execute: async (input) => {
    const { keyword, architecture, limit } = (input ?? {}) as {
      keyword?: string;
      architecture?: string;
      limit?: number;
    };
    let images: ReadonlyArray<ListedImageSource | null | undefined>;
    try {
      images = await fetchImages();
    } catch (error) {
      return webMCPError(
        'images_unavailable',
        `The image list could not be loaded: ${(error as Error)?.message ?? error}`,
      );
    }
    return listImages(images, {
      keyword,
      architecture,
      limit: _.clamp(
        Math.trunc(limit ?? DEFAULT_IMAGE_LIMIT),
        1,
        MAX_IMAGE_LIMIT,
      ),
    });
  },
});

/** Registers `bai_list_images` (ADR 0025); the images are fetched only when the tool is called. */
const WebMCPImageListTool: React.FC = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const loginConfig = useEffectiveLoginConfig();

  const fetchImages = async () => {
    const result = await fetchQuery<WebMCPImageListToolQuery>(
      relayEnvironment,
      // The launcher's own image query, so the list matches its selector.
      graphql`
        query WebMCPImageListToolQuery($installed: Boolean) {
          images(is_installed: $installed) {
            registry
            namespace
            tag
            architecture
            installed
            labels {
              key
              value
            }
          }
        }
      `,
      loginConfig.showNonInstalledImages ? {} : { installed: true },
      { fetchPolicy: 'store-or-network' },
    ).toPromise();
    return result?.images ?? [];
  };

  useWebMCPTool(createListImagesTool(fetchImages));

  return null;
};

export default WebMCPImageListTool;
