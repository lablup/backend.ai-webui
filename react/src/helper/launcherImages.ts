/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { launcherImagesImageFragment$key } from '../__generated__/launcherImagesImageFragment.graphql';
import type { launcherImagesNamespacesQuery } from '../__generated__/launcherImagesNamespacesQuery.graphql';
import type { launcherImagesPublicQuery } from '../__generated__/launcherImagesPublicQuery.graphql';
import type { launcherImagesScopedQuery } from '../__generated__/launcherImagesScopedQuery.graphql';
import { thrownPermissionDeniedCode } from '../components/DashboardPanels/panelPermission';
import { parseImageTag } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { fetchQuery, graphql, readInlineData } from 'react-relay';
import type { Environment } from 'relay-runtime';

/** An image of the launcher's environment select, in the shape the launcher's rules read. */
export type Image = {
  /** The image `entityId`. */
  id: string;
  /** The canonical name, `registry/namespace:tag`. */
  name: string;
  registry: string;
  namespace: string;
  tag: string;
  architecture: string;
  /** The image name without its registry and project, `python` of `cr.backend.ai/stable/python`. */
  base_image_name: string;
  /** The part of the tag before the first `-`. */
  version: string;
  /** The tokens after the version of the tag. */
  tags: Array<{ key: string; value: string | null }>;
  labels: Array<{ key: string; value: string }>;
  resource_limits: Array<{
    key: string;
    min?: string | null;
    max?: string | null;
  }>;
  supported_accelerators: Array<string>;
};

const IMAGE_PAGE_LIMIT = 100;
const NAMESPACE_LIMIT = 100;

/** A refused read counts as empty; a network error, a 5xx or a lost session is rethrown. */
const absorbPermissionDenied = (error: unknown): undefined => {
  if (thrownPermissionDeniedCode(error)) return undefined;
  throw error;
};

const toLauncherImage = (
  imageFrgmt: launcherImagesImageFragment$key,
): Image => {
  const image = readInlineData(
    graphql`
      fragment launcherImagesImageFragment on Image @inline {
        entityId
        name
        registryHost
        image
        tag
        architecture
        accelerators
        labels {
          key
          value
        }
        resourceLimits {
          slotName
          min
          max
        }
      }
    `,
    imageFrgmt,
  );
  const { version, tags } = parseImageTag(image.tag);
  return {
    id: image.entityId,
    name: image.name,
    registry: image.registryHost,
    namespace: image.image,
    tag: image.tag ?? '',
    architecture: image.architecture,
    base_image_name: _.last(image.image.split('/')) ?? image.image,
    version,
    tags,
    labels: _.map(image.labels, ({ key, value }) => ({ key, value })),
    resource_limits: _.map(image.resourceLimits, (limit) => ({
      key: limit.slotName,
      min: limit.min,
      max: limit.max,
    })),
    supported_accelerators: [...image.accelerators],
  };
};

type NamespaceScope = {
  domainId?: string;
  projectId?: string;
};

/**
 * The ids of the non-global registry namespaces of a scope, every page. A scope
 * the caller may not read counts as empty: the server answers with `data: null`,
 * which Relay throws.
 */
const fetchNamespaceIds = async (
  env: Environment,
  { domainId, projectId }: NamespaceScope,
): Promise<string[]> => {
  const namespaceIds: string[] = [];
  for (let offset = 0; ; offset += NAMESPACE_LIMIT) {
    const page = await fetchQuery<launcherImagesNamespacesQuery>(
      env,
      graphql`
        query launcherImagesNamespacesQuery(
          $domainIds: [UUID!]
          $projectIds: [UUID!]
          $offset: Int!
          $limit: Int!
        ) {
          scopedContainerRegistryNamespaces(
            orderBy: [{ namespace: ASC }]
            scope: { domainIds: $domainIds, projectIds: $projectIds }
            filter: { isGlobal: false }
            offset: $offset
            limit: $limit
          ) {
            totalCount
            items {
              entityId
            }
          }
        }
      `,
      {
        domainIds: domainId ? [domainId] : null,
        projectIds: projectId ? [projectId] : null,
        offset,
        limit: NAMESPACE_LIMIT,
      },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(absorbPermissionDenied);
    const namespaces = page?.scopedContainerRegistryNamespaces;
    namespaceIds.push(..._.map(namespaces?.items, (item) => item.entityId));
    if (offset + NAMESPACE_LIMIT >= (namespaces?.totalCount ?? 0)) {
      break;
    }
  }
  return namespaceIds;
};

/**
 * The images the user can pick for a session: the public ones and those of the
 * registry namespaces of the domain and the project, every page.
 */
// TODO(needs-backend): the image filters have no "installed on an agent" condition, so
// `showNonInstalledImages` has no effect and every image is listed.
export const fetchLauncherImages = async (
  env: Environment,
  domainId: string,
  projectId: string | undefined,
): Promise<Image[]> => {
  const images: Image[] = [];
  for (let offset = 0; ; offset += IMAGE_PAGE_LIMIT) {
    // A user the public image search refuses still launches from the images
    // of the scope's namespaces.
    const page = await fetchQuery<launcherImagesPublicQuery>(
      env,
      graphql`
        query launcherImagesPublicQuery($offset: Int!, $limit: Int!) {
          publicImages(
            orderBy: [{ name: ASC }]
            offset: $offset
            limit: $limit
          ) {
            totalCount
            items {
              ...launcherImagesImageFragment
            }
          }
        }
      `,
      { offset, limit: IMAGE_PAGE_LIMIT },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(absorbPermissionDenied);
    const publicImages = page?.publicImages;
    images.push(..._.map(publicImages?.items, (item) => toLauncherImage(item)));
    if (offset + IMAGE_PAGE_LIMIT >= (publicImages?.totalCount ?? 0)) {
      break;
    }
  }

  // The domain scope is refused to a regular user, the project scope is not.
  const [domainNamespaceIds, projectNamespaceIds] = await Promise.all([
    fetchNamespaceIds(env, { domainId }),
    projectId ? fetchNamespaceIds(env, { projectId }) : [],
  ]);
  const namespaceIds = _.uniq([...domainNamespaceIds, ...projectNamespaceIds]);
  for (let offset = 0; !_.isEmpty(namespaceIds); offset += IMAGE_PAGE_LIMIT) {
    const page = await fetchQuery<launcherImagesScopedQuery>(
      env,
      graphql`
        query launcherImagesScopedQuery(
          $namespaceIds: [UUID!]!
          $offset: Int!
          $limit: Int!
        ) {
          scopedImages(
            scope: { containerRegistryNamespaceIds: $namespaceIds }
            orderBy: [{ name: ASC }]
            offset: $offset
            limit: $limit
          ) {
            totalCount
            items {
              ...launcherImagesImageFragment
            }
          }
        }
      `,
      { namespaceIds, offset, limit: IMAGE_PAGE_LIMIT },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    images.push(
      ..._.map(page?.scopedImages.items, (item) => toLauncherImage(item)),
    );
    if (offset + IMAGE_PAGE_LIMIT >= (page?.scopedImages.totalCount ?? 0)) {
      break;
    }
  }
  return _.uniqBy(images, 'id');
};

const LAUNCHER_IMAGES_STALE_TIME_MS = 5 * 60 * 1000;

/** The TanStack query that caches the launcher's image list per domain and project. */
export const launcherImagesQueryOptions = (
  env: Environment,
  domainId: string,
  projectId: string | undefined,
) => ({
  queryKey: ['launcherImages', domainId, projectId ?? null],
  queryFn: () => fetchLauncherImages(env, domainId, projectId),
  staleTime: LAUNCHER_IMAGES_STALE_TIME_MS,
});
