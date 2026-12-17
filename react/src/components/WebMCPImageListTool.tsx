/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { compareImageVersions, isPrivateImage } from '../helper';
import { launcherImagesQueryOptions } from '../helper/launcherImages';
import type { Image as ImageNode } from '../helper/launcherImages';
import { useCurrentDomain, useSuspendedBackendaiClient } from '../hooks';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import { useQueryClient } from '@tanstack/react-query';
import { useWebMCPTool, webMCPError, type WebMCPTool } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useRelayEnvironment } from 'react-relay';

export interface ListedImage {
  /** `registry/namespace:tag@architecture`, as `bai_prepare_session` takes it. */
  image: string;
  name: string;
  tag: string;
  architecture: string;
  /** Apps a session of this image can open (the `ai.backend.service-ports` label). */
  apps: Array<string>;
  /** Parsed tag components, e.g. `{ python: '3.11', cuda: '12.1' }`. */
  versions: Record<string, string>;
  accelerators: ReadonlyArray<string>;
  /** Per resource slot, the `min`/`max` the image asks for (`max` empty when unbounded). */
  resourceLimits: Record<string, { min: string; max: string }>;
}

export const DEFAULT_IMAGE_LIMIT = 20;
export const MAX_IMAGE_LIMIT = 50;

const ARCHITECTURE_ALIASES: ReadonlyArray<ReadonlyArray<string>> = [
  ['x86_64', 'amd64'],
  ['aarch64', 'arm64'],
];

/** The spellings a registry may store for this architecture. */
export const architectureSpellings = (architecture: string) => {
  const lower = architecture.toLowerCase();
  return ARCHITECTURE_ALIASES.find((names) => names.includes(lower)) ?? [lower];
};

/** Whether every keyword word is in the image path or tag and the architecture matches. */
export const matchesImage = (
  image: ImageNode,
  { keyword, architecture }: { keyword?: string; architecture?: string },
) => {
  // `python:3.11` is the image path and the tag, so `:` separates words too.
  const words = _.words(keyword ?? '', /[^\s:]+/g);
  return (
    (!architecture ||
      architectureSpellings(architecture).includes(
        image.architecture.toLowerCase(),
      )) &&
    // The registry host would match short words on every image.
    _.every(words, (word) => {
      const lowerWord = word.toLowerCase();
      return (
        `${image.namespace}`.toLowerCase().includes(lowerWord) ||
        image.tag.toLowerCase().includes(lowerWord)
      );
    })
  );
};

const labelValue = (node: ImageNode, key: string) =>
  node.labels.find((label) => label.key === key)?.value;

/** The `ai.backend.service-ports` label (`app:protocol:port,…`) as app names. */
export const appsOf = (servicePorts: string | undefined) =>
  _.uniq(
    _.compact(
      (servicePorts ?? '')
        .split(',')
        .map((entry) => entry.split(':')[0]?.trim()),
    ),
  );

export const toListedImage = (node: ImageNode): ListedImage => ({
  image: `${node.name}@${node.architecture}`,
  name: _.last(node.namespace.split('/')) ?? node.namespace,
  tag: node.tag,
  architecture: node.architecture,
  apps: appsOf(labelValue(node, 'ai.backend.service-ports')),
  versions: _.fromPairs(
    node.tags.map((entry) => [entry.key, entry.value ?? '']),
  ),
  accelerators: node.supported_accelerators,
  resourceLimits: _.fromPairs(
    node.resource_limits.map(({ key, min, max }) => [
      key,
      { min: min ?? '', max: max ?? '' },
    ]),
  ),
});

const CUSTOMIZED_OWNER_LABEL = 'ai.backend.customized-image.owner';
const CUSTOMIZED_NAME_LABEL = 'ai.backend.customized-image.name';

/**
 * A session-committed image is the user's own or the project's; the project
 * scope also reaches other members' ones, which the launcher never offers.
 */
export const isOwnOrSharedImage = (
  node: ImageNode,
  { userId, projectId }: { userId: string; projectId: string },
) => {
  const owner = labelValue(node, CUSTOMIZED_OWNER_LABEL);
  if (owner === undefined) {
    return labelValue(node, CUSTOMIZED_NAME_LABEL) === undefined;
  }
  return owner === `user:${userId}` || owner === `project:${projectId}`;
};

/**
 * The page's images the launcher would offer (private ones and other users'
 * customized ones left out), grouped by `registry/namespace` with the newest
 * tag first in each group.
 */
export const listImages = (
  nodes: ReadonlyArray<ImageNode>,
  {
    limit = DEFAULT_IMAGE_LIMIT,
    userId,
    projectId,
  }: { limit?: number; userId: string; projectId: string },
) => {
  const listed = nodes
    // The launcher hides private images too (`ImageEnvironmentSelectFormItems`).
    .filter(
      (node) =>
        !isPrivateImage(node) &&
        isOwnOrSharedImage(node, { userId, projectId }),
    )
    .map(toListedImage)
    .sort((a, b) => {
      const groupA = a.image.slice(0, a.image.lastIndexOf(':'));
      const groupB = b.image.slice(0, b.image.lastIndexOf(':'));
      return (
        groupA.localeCompare(groupB) ||
        compareImageVersions(b.tag.split('-')[0], a.tag.split('-')[0]) ||
        a.tag.localeCompare(b.tag) ||
        a.architecture.localeCompare(b.architecture)
      );
    });
  return {
    images: listed.slice(0, limit),
    total: listed.length,
    truncated: listed.length > limit,
  };
};

export interface ImageListContext {
  userId: string;
  projectId: string | null | undefined;
}

export const createListImagesTool = (
  context: ImageListContext,
  fetchImages: (projectId: string) => Promise<ReadonlyArray<ImageNode>>,
): WebMCPTool => ({
  name: 'bai_list_images',
  description:
    'List the container images this user can pick for a session in the current project, grouped by registry/namespace with the newest tag first in each group. Narrow with keyword (every word must appear in the image path or tag, e.g. "python" or "vllm 0.9") and architecture (e.g. "x86_64" or "aarch64"). Returns { images: [{ image, name, tag, architecture, apps, versions, accelerators, resourceLimits }], total, truncated }: apps are the apps a session can open (e.g. jupyter, vscode), versions the parsed tag components (e.g. python, cuda), accelerators the supported accelerator types, resourceLimits the min/max per resource slot. When truncated, narrow the keyword. Pass an image value unchanged as bai_prepare_session\'s image; never guess image names.',
  inputSchema: {
    type: 'object',
    properties: {
      keyword: {
        type: 'string',
        maxLength: 200,
        description: 'Words every listed image path or tag must contain.',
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
    const { userId, projectId } = context;
    if (!projectId) {
      return webMCPError(
        'no_project',
        'No project is selected in this tab, so there are no images to list.',
      );
    }
    const images = await fetchImages(projectId);
    return listImages(
      _.filter(images, (image) =>
        matchesImage(image, { keyword, architecture }),
      ),
      { limit, userId, projectId },
    );
  },
});

const WebMCPImageListToolRegistrar: React.FC = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const queryClient = useQueryClient();
  // Sanctioned global reader (ADR 0001): the images the current project reaches.
  const currentProject = useCurrentProjectValue();
  const baiClient = useSuspendedBackendaiClient();
  const { id: currentDomainId } = useCurrentDomain();

  const fetchImages = (projectId: string) =>
    queryClient.fetchQuery(
      launcherImagesQueryOptions(relayEnvironment, currentDomainId, projectId),
    );

  useWebMCPTool(
    createListImagesTool(
      { userId: baiClient.user_uuid, projectId: currentProject?.id },
      fetchImages,
    ),
  );

  return null;
};

/** Registers `bai_list_images` (ADR 0025, catalog lookups); the images are fetched only when the tool is called. */
const WebMCPImageListTool: React.FC = () => <WebMCPImageListToolRegistrar />;

export default WebMCPImageListTool;
