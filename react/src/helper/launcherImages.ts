/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { launcherImagesImageFragment$key } from '../__generated__/launcherImagesImageFragment.graphql';
import type { launcherImagesQuery } from '../__generated__/launcherImagesQuery.graphql';
import type { Image } from '../types/image';
import {
  parseImageTag,
  permissionDeniedCode,
  thrownPermissionDeniedCode,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { fetchQuery, graphql, readInlineData } from 'react-relay';
import type { Environment } from 'relay-runtime';

const IMAGE_PAGE_LIMIT = 100;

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

/**
 * The images the user can pick for a session in the project, every page. The
 * server decides which ones the project and the user reach.
 */
// TODO(needs-backend): the image filters have no "installed on an agent" condition, so
// `showNonInstalledImages` has no effect and every image is listed.
export const fetchLauncherImages = async (
  env: Environment,
  projectId: string | null | undefined,
): Promise<Image[]> => {
  if (!projectId) return [];
  const images: Image[] = [];
  for (let offset = 0; ; offset += IMAGE_PAGE_LIMIT) {
    // `@catch`: a field error nulls `project` without failing the request.
    const data = await fetchQuery<launcherImagesQuery>(
      env,
      graphql`
        query launcherImagesQuery(
          $projectId: UUID!
          $offset: Int!
          $limit: Int!
        ) {
          project(id: $projectId) @catch(to: RESULT) {
            images(orderBy: [{ name: ASC }], offset: $offset, limit: $limit) {
              totalCount
              items {
                ...launcherImagesImageFragment
              }
            }
          }
        }
      `,
      { projectId, offset, limit: IMAGE_PAGE_LIMIT },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(absorbPermissionDenied);
    const project = data?.project;
    if (project && !project.ok) {
      if (permissionDeniedCode(project.errors)) return [];
      throw new Error('Failed to read the project images', {
        cause: project.errors,
      });
    }
    const page = project?.value?.images;
    images.push(..._.map(page?.items, (item) => toLauncherImage(item)));
    if (offset + IMAGE_PAGE_LIMIT >= (page?.totalCount ?? 0)) {
      break;
    }
  }
  return _.uniqBy(images, 'id');
};

const LAUNCHER_IMAGES_STALE_TIME_MS = 5 * 60 * 1000;

/** The TanStack query that caches the launcher's image list per project. */
export const launcherImagesQueryOptions = (
  env: Environment,
  projectId: string | null | undefined,
) => ({
  queryKey: ['launcherImages', projectId ?? null],
  queryFn: () => fetchLauncherImages(env, projectId),
  staleTime: LAUNCHER_IMAGES_STALE_TIME_MS,
});
