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
import ErrorBoundaryWithNullFallback from './ErrorBoundaryWithNullFallback';
import { useWebMCPTool, type WebMCPTool } from 'backend.ai-ui';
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

const ARCHITECTURE_ALIASES: Record<string, string> = {
  amd64: 'x86_64',
  arm64: 'aarch64',
};

const normalizeArchitecture = (architecture: string) => {
  const lower = architecture.toLowerCase();
  return ARCHITECTURE_ALIASES[lower] ?? lower;
};

/**
 * The images the launcher's selector offers, narrowed by keyword (matched
 * against `namespace:tag`) and architecture, grouped by `registry/namespace` with the
 * newest tag first in each group.
 */
export const listImages = (
  images: ReadonlyArray<ListedImageSource | null | undefined>,
  {
    keyword,
    architecture,
    limit = DEFAULT_IMAGE_LIMIT,
  }: { keyword?: string; architecture?: string; limit?: number },
) => {
  const words = _.words(keyword?.toLowerCase() ?? '', /[^\s]+/g);
  const wantedArchitecture = architecture
    ? normalizeArchitecture(architecture)
    : null;
  const sorted = _.compact(images)
    .filter((image) => {
      if (
        !image.registry ||
        !image.namespace ||
        !image.tag ||
        !image.architecture
      ) {
        return false;
      }
      // The launcher hides private images too (`ImageEnvironmentSelectFormItems`).
      if (isPrivateImage(image)) return false;
      if (
        wantedArchitecture &&
        normalizeArchitecture(image.architecture ?? '') !== wantedArchitecture
      ) {
        return false;
      }
      // The registry host and architecture would match short words on every image.
      const name = `${image.namespace}:${image.tag}`.toLowerCase();
      return words.every((word) => name.includes(word));
    })
    .sort(
      (a, b) =>
        (a.registry ?? '').localeCompare(b.registry ?? '') ||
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
    'List the container images this user can pick in the session launcher, grouped by registry/namespace with the newest tag first in each group. Narrow with keyword (words matched against "namespace:tag", e.g. "python" or "vllm 0.9") and architecture (e.g. "x86_64" or "aarch64"). Returns { images: [{ image, name, tag, architecture, installed }], total, truncated }; when truncated, narrow the keyword. Pass an image value unchanged as bai_prepare_session\'s image; never guess image names.',
  inputSchema: {
    type: 'object',
    properties: {
      keyword: {
        type: 'string',
        maxLength: 200,
        description: 'Words every listed "namespace:tag" must contain.',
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
  // A failed query rejects; `useWebMCPTool` turns that into the error result.
  execute: async (input) => {
    const { keyword, architecture, limit } = input as {
      keyword?: string;
      architecture?: string;
      limit?: number;
    };
    return listImages(await fetchImages(), { keyword, architecture, limit });
  },
});

const WebMCPImageListToolRegistrar: React.FC = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const loginConfig = useEffectiveLoginConfig();

  const fetchImages = async () => {
    const result = await fetchQuery<WebMCPImageListToolQuery>(
      relayEnvironment,
      // The launcher's image query (`ImageEnvironmentSelectFormItems`), so the list matches its selector.
      // TODO(needs-backend): #10300 `ImageV2Filter` has no installed-on-an-agent filter, so this stays on `images`.
      graphql`
        query WebMCPImageListToolQuery($installed: Boolean) {
          images(is_installed: $installed) {
            id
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
      { fetchPolicy: 'network-only' },
    ).toPromise();
    return result?.images ?? [];
  };

  useWebMCPTool(createListImagesTool(fetchImages));

  return null;
};

/** Registers `bai_list_images` (ADR 0025, catalog lookups); the images are fetched only when the tool is called. */
const WebMCPImageListTool: React.FC = () => (
  // Its own boundary, so a failure here leaves the other app-shell tools registered.
  <ErrorBoundaryWithNullFallback>
    <WebMCPImageListToolRegistrar />
  </ErrorBoundaryWithNullFallback>
);

export default WebMCPImageListTool;
