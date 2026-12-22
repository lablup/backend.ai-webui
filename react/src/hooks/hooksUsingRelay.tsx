/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { hooksUsingRelay_ResourcePolicyQuery } from '../__generated__/hooksUsingRelay_ResourcePolicyQuery.graphql';
import { hooksUsingRelay_ScopedImageReferenceQuery } from '../__generated__/hooksUsingRelay_ScopedImageReferenceQuery.graphql';
import { SIGNED_32BIT_MAX_INT, useUpdatableState } from 'backend.ai-ui';
import { useCallback } from 'react';
import { graphql, FetchPolicy, useLazyLoadQuery } from 'react-relay';

interface FetchOptions {
  fetchKey?: string | number;
  fetchPolicy?: FetchPolicy;
}
/**
 * The resource policy limits of the current user and how many more sessions
 * the user may start. The remaining count is the `maxConcurrentSessions` of the
 * user's resource policy minus the sessions of the user in a state the limit
 * holds (the backend `HoldingStates()`). The server keeps a session over the
 * limit pending, so a difference in what the server counts only changes this
 * hint.
 */
export const useCurrentResourcePolicyLazyLoadQuery = (
  options: FetchOptions = {
    fetchPolicy: 'store-and-network',
  },
) => {
  'use memo';
  const [fetchKey, updateFetchKey] = useUpdatableState('first');

  const { myUser, mySessions } =
    useLazyLoadQuery<hooksUsingRelay_ResourcePolicyQuery>(
      graphql`
        query hooksUsingRelay_ResourcePolicyQuery {
          myUser {
            entityId
            resourcePolicy {
              entityId
              name
              maxConcurrentSessions
              maxContainersPerSession
            }
          }
          mySessions(
            filter: {
              state: {
                in: [
                  RESERVED
                  PREPARING
                  CREATING
                  RUNNING
                  STOPPING
                  TERMINATING
                ]
              }
            }
            limit: 1
          ) {
            totalCount
          }
        }
      `,
      {},
      {
        ...options,
        fetchKey: fetchKey + options.fetchKey,
      },
    );

  const refresh = useCallback(() => {
    updateFetchKey();
  }, [updateFetchKey]);

  // A `null` limit is no limit.
  const max =
    myUser?.resourcePolicy?.maxConcurrentSessions ?? SIGNED_32BIT_MAX_INT;

  return [
    {
      resourcePolicy: myUser?.resourcePolicy ?? null,
      sessionLimitAndRemaining: {
        max,
        remaining: max - (mySessions?.totalCount ?? 0),
      },
    },
    { refresh },
  ] as const;
};

/**
 * Resolves an image id to its full reference `<canonicalName>@<architecture>`,
 * for admin pages. Returns `null` when no `imageId` is passed; otherwise falls
 * back to the raw id when the image cannot be read.
 */
export const useScopedImageReference = (
  imageId: string | null | undefined,
  options: FetchOptions = { fetchPolicy: 'store-or-network' },
): string | null => {
  'use memo';
  const data = useLazyLoadQuery<hooksUsingRelay_ScopedImageReferenceQuery>(
    graphql`
      query hooksUsingRelay_ScopedImageReferenceQuery(
        $id: UUID!
        $skip: Boolean!
      ) {
        image(id: $id) @skip(if: $skip) {
          name
          architecture
        }
      }
    `,
    { id: imageId ?? '', skip: !imageId },
    imageId ? options : { ...options, fetchPolicy: 'store-only' },
  );
  if (!imageId) return null;
  const image = data.image;
  if (!image?.name) return imageId;
  return image.architecture
    ? `${image.name}@${image.architecture}`
    : image.name;
};
