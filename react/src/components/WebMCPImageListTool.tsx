/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ImageSearchScope,
  ImageV2Filter,
  WebMCPImageListToolQuery,
} from '../__generated__/WebMCPImageListToolQuery.graphql';
import { compareImageVersions, isPrivateImage } from '../helper';
import { useCurrentDomain, useSuspendedBackendaiClient } from '../hooks';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import ErrorBoundaryWithNullFallback from './ErrorBoundaryWithNullFallback';
import { useWebMCPTool, webMCPError, type WebMCPTool } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

type ImageNode = NonNullable<
  NonNullable<WebMCPImageListToolQuery['response']['scopedImagesV2']>['edges']
>[number]['node'];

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
  lastUsedAt: string | null;
}

export const DEFAULT_IMAGE_LIMIT = 20;
export const MAX_IMAGE_LIMIT = 50;
/** One page of the server's answer; the version sort and the private filter run on it. */
export const FETCH_LIMIT = 100;

const ARCHITECTURE_ALIASES: ReadonlyArray<ReadonlyArray<string>> = [
  ['x86_64', 'amd64'],
  ['aarch64', 'arm64'],
];

/** The spellings a registry may store for this architecture. */
export const architectureSpellings = (architecture: string) => {
  const lower = architecture.toLowerCase();
  return ARCHITECTURE_ALIASES.find((names) => names.includes(lower)) ?? [lower];
};

/** The server-side filter: alive images, every keyword word in the image path or tag. */
export const imageFilterOf = ({
  keyword,
  architecture,
}: {
  keyword?: string;
  architecture?: string;
}): ImageV2Filter => {
  // `python:3.11` is the image path and the tag, so `:` separates words too.
  const words = _.words(keyword ?? '', /[^\s:]+/g);
  const conditions: Array<ImageV2Filter> = [
    ...(architecture
      ? [
          {
            OR: architectureSpellings(architecture).map((name) => ({
              architecture: { iEquals: name },
            })),
          },
        ]
      : []),
    // The registry host would match short words on every image.
    ...words.map((word) => ({
      OR: [{ image: { iContains: word } }, { tag: { iContains: word } }],
    })),
  ];
  return {
    status: { equals: 'ALIVE' },
    ...(conditions.length > 0 && { AND: conditions }),
  };
};

const labelValue = (node: ImageNode, key: string) =>
  node.metadata.labels.find((label) => label.key === key)?.value;

const tagOf = (canonicalName: string) =>
  canonicalName.slice(canonicalName.lastIndexOf(':') + 1);

/** The `ai.backend.service-ports` label (`app:protocol:port,…`) as app names. */
export const appsOf = (servicePorts: string | undefined) =>
  _.uniq(
    _.compact(
      (servicePorts ?? '')
        .split(',')
        .map((entry) => entry.split(':')[0]?.trim()),
    ),
  );

export const toListedImage = (node: ImageNode): ListedImage => {
  const { canonicalName, namespace, architecture } = node.identity;
  return {
    image: `${canonicalName}@${architecture}`,
    name: _.last(namespace.split('/')) ?? namespace,
    tag: tagOf(canonicalName),
    architecture,
    apps: appsOf(labelValue(node, 'ai.backend.service-ports')),
    versions: _.fromPairs(
      node.metadata.tags.map((entry) => [entry.key, entry.value]),
    ),
    accelerators: node.requirements.supportedAccelerators,
    resourceLimits: _.fromPairs(
      node.requirements.resourceLimits.map(({ key, min, max }) => [
        key,
        { min, max },
      ]),
    ),
    lastUsedAt: node.metadata.lastUsedAt ?? null,
  };
};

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
    count,
    limit = DEFAULT_IMAGE_LIMIT,
    userId,
    projectId,
  }: { count: number; limit?: number; userId: string; projectId: string },
) => {
  const listed = nodes
    // The launcher hides private images too (`ImageEnvironmentSelectFormItems`).
    .filter(
      (node) =>
        !isPrivateImage(node.metadata) &&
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
    total: listed.length + Math.max(0, count - nodes.length),
    truncated: listed.length > limit || count > nodes.length,
  };
};

/**
 * The scopes the image read ORs together, as the other `scopedImagesV2` pickers do.
 * `project` alone misses registries reached through the domain on current managers.
 */
export const imageScopeOf = ({
  domainId,
  projectId,
}: {
  domainId: string | null | undefined;
  projectId: string;
}): ImageSearchScope => ({
  ...(domainId && { domain: [{ value: domainId }] }),
  project: [{ value: projectId }],
  public: true,
});

export interface ImageListContext {
  userId: string;
  projectId: string | null | undefined;
}

export const createListImagesTool = (
  context: ImageListContext,
  fetchImages: (
    filter: ImageV2Filter,
    projectId: string,
  ) => Promise<{
    nodes: ReadonlyArray<ImageNode>;
    count: number;
  }>,
): WebMCPTool => ({
  name: 'bai_list_images',
  description:
    'List the container images this user can pick for a session in the current project, grouped by registry/namespace with the newest tag first in each group. Narrow with keyword (every word must appear in the image path or tag, e.g. "python" or "vllm 0.9") and architecture (e.g. "x86_64" or "aarch64"). Returns { images: [{ image, name, tag, architecture, apps, versions, accelerators, resourceLimits, lastUsedAt }], total, truncated }: apps are the apps a session can open (e.g. jupyter, vscode), versions the parsed tag components (e.g. python, cuda), accelerators the supported accelerator types, resourceLimits the min/max per resource slot. When truncated, narrow the keyword. Pass an image value unchanged as bai_prepare_session\'s image; never guess image names.',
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
    const { nodes, count } = await fetchImages(
      imageFilterOf({ keyword, architecture }),
      projectId,
    );
    return listImages(nodes, { count, limit, userId, projectId });
  },
});

const WebMCPImageListToolRegistrar: React.FC = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  // Sanctioned global reader (ADR 0001): the images the current project reaches.
  const currentProject = useCurrentProjectValue();
  const baiClient = useSuspendedBackendaiClient();
  const { id: currentDomainId } = useCurrentDomain();

  const fetchImages = async (filter: ImageV2Filter, projectId: string) => {
    const result = await fetchQuery<WebMCPImageListToolQuery>(
      relayEnvironment,
      // `scopedImagesV2` needs a 26.9.0a4+ manager (ADR 0012).
      graphql`
        query WebMCPImageListToolQuery(
          $scope: ImageSearchScope!
          $filter: ImageV2Filter
          $limit: Int!
        ) {
          scopedImagesV2(
            scope: $scope
            filter: $filter
            orderBy: [
              { field: IMAGE, direction: ASC }
              { field: TAG, direction: DESC }
            ]
            limit: $limit
          ) {
            count
            edges {
              node {
                id
                identity {
                  canonicalName
                  namespace
                  architecture
                }
                metadata {
                  lastUsedAt
                  tags {
                    key
                    value
                  }
                  labels {
                    key
                    value
                  }
                }
                requirements {
                  supportedAccelerators
                  resourceLimits {
                    key
                    min
                    max
                  }
                }
              }
            }
          }
        }
      `,
      {
        scope: imageScopeOf({ domainId: currentDomainId, projectId }),
        filter,
        limit: FETCH_LIMIT,
      },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const connection = result?.scopedImagesV2;
    // A field error nulls the whole connection; report it instead of "no images".
    if (!connection) {
      throw new Error('The image list could not be read from the server.');
    }
    return {
      nodes: _.map(connection?.edges, 'node'),
      count: connection?.count ?? 0,
    };
  };

  useWebMCPTool(
    createListImagesTool(
      { userId: baiClient.user_uuid, projectId: currentProject?.id },
      fetchImages,
    ),
  );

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
