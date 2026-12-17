/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '.';
import { hooksUsingRelay_ImageCanonicalNameQuery } from '../__generated__/hooksUsingRelay_ImageCanonicalNameQuery.graphql';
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
 * Resolve an image id (raw UUID stored on `execution.imageId`) to its
 * canonical name via the user-scoped `imageV2` query. Returns `null` when no
 * `imageId` is passed; otherwise returns the canonical name or falls back to
 * the `imageId` itself when the image cannot be resolved.
 */
export const useImageCanonicalName = (
  imageId: string | null | undefined,
  options: FetchOptions = { fetchPolicy: 'store-or-network' },
): string | null => {
  'use memo';
  const data = useLazyLoadQuery<hooksUsingRelay_ImageCanonicalNameQuery>(
    graphql`
      query hooksUsingRelay_ImageCanonicalNameQuery($id: ID!) {
        imageV2(id: $id) {
          identity {
            canonicalName
          }
        }
      }
    `,
    { id: imageId ?? '' },
    imageId ? options : { ...options, fetchPolicy: 'store-only' },
  );
  if (!imageId) return null;
  return data.imageV2?.identity.canonicalName ?? imageId;
};

/**
 * Resolves an image id to its full reference `<canonicalName>@<architecture>`
 * through `scopedImagesV2` over the current domain and public registries
 * (ADR 0012), for admin pages. Returns `null` when no `imageId` is passed;
 * otherwise falls back to the canonical name alone, then the raw id.
 */
export const useScopedImageReference = (
  imageId: string | null | undefined,
  options: FetchOptions = { fetchPolicy: 'store-or-network' },
): string | null => {
  'use memo';
  const { id: currentDomainId } = useCurrentDomain();
  const domainScope = { domain: [{ value: currentDomainId }] };
  const data = useLazyLoadQuery<hooksUsingRelay_ScopedImageReferenceQuery>(
    graphql`
      query hooksUsingRelay_ScopedImageReferenceQuery(
        $id: UUID!
        $scope: ImageSearchScope!
      ) {
        scopedImagesV2(
          scope: $scope
          filter: { id: { equals: $id } }
          limit: 1
        ) {
          edges {
            node {
              identity {
                canonicalName
                architecture
              }
            }
          }
        }
      }
    `,
    { id: imageId ?? '', scope: { ...domainScope, public: true } },
    imageId ? options : { ...options, fetchPolicy: 'store-only' },
  );
  if (!imageId) return null;
  const identity = data.scopedImagesV2?.edges?.[0]?.node?.identity;
  if (!identity?.canonicalName) return imageId;
  return identity.architecture
    ? `${identity.canonicalName}@${identity.architecture}`
    : identity.canonicalName;
};
