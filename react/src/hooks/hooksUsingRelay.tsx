/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient, useCurrentDomain } from '.';
import { hooksUsingRelay_KeyPairQuery } from '../__generated__/hooksUsingRelay_KeyPairQuery.graphql';
import { hooksUsingRelay_KeyPairResourcePolicyQuery } from '../__generated__/hooksUsingRelay_KeyPairResourcePolicyQuery.graphql';
import { hooksUsingRelay_ScopedImageReferenceQuery } from '../__generated__/hooksUsingRelay_ScopedImageReferenceQuery.graphql';
import { SIGNED_32BIT_MAX_INT, useUpdatableState } from 'backend.ai-ui';
import { graphql, FetchPolicy, useLazyLoadQuery } from 'react-relay';

interface FetchOptions {
  fetchKey?: string | number;
  fetchPolicy?: FetchPolicy;
}
const useKeyPairLazyLoadQuery = (
  accessKey: string,
  options: FetchOptions = {
    fetchPolicy: 'network-only',
  },
) => {
  'use memo';
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  // TODO(needs-backend): #11102 KeyPairV2 has no `concurrency_used`, so this stays on legacy `keypair`.
  const { keypair } = useLazyLoadQuery<hooksUsingRelay_KeyPairQuery>(
    graphql`
      query hooksUsingRelay_KeyPairQuery($accessKey: String!) {
        keypair(access_key: $accessKey) {
          id
          resource_policy
          concurrency_used
        }
      }
    `,
    {
      accessKey: accessKey,
    },
    {
      ...options,
      fetchKey: fetchKey + options.fetchKey,
    },
  );

  const refresh = () => {
    updateFetchKey();
  };

  return [keypair, { refresh }] as const;
};

/** The launch forms enforce these limits, so an old result is never shown (ADR 0063). */
export const useCurrentKeyPairResourcePolicyLazyLoadQuery = (
  options: FetchOptions = {
    fetchPolicy: 'network-only',
  },
) => {
  'use memo';
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const baiClient = useSuspendedBackendaiClient();
  const [keypair] = useKeyPairLazyLoadQuery(baiClient?._config.accessKey);

  const { keypair_resource_policy } =
    useLazyLoadQuery<hooksUsingRelay_KeyPairResourcePolicyQuery>(
      graphql`
        query hooksUsingRelay_KeyPairResourcePolicyQuery($name: String!) {
          keypair_resource_policy(name: $name) {
            max_containers_per_session
            max_concurrent_sessions
          }
        }
      `,
      {
        name: keypair?.resource_policy || '',
      },
      {
        ...options,
        fetchKey: fetchKey + options.fetchKey,
      },
    );

  const refresh = () => {
    updateFetchKey();
  };

  return [
    {
      keypairResourcePolicy: (keypair_resource_policy || {}) as NonNullable<
        typeof keypair_resource_policy
      >,
      keypair: (keypair || {}) as NonNullable<typeof keypair>,
      sessionLimitAndRemaining: {
        max:
          (keypair_resource_policy || {}).max_concurrent_sessions ||
          SIGNED_32BIT_MAX_INT,
        remaining:
          ((keypair_resource_policy || {}).max_concurrent_sessions ||
            SIGNED_32BIT_MAX_INT) - ((keypair || {}).concurrency_used || 0),
      },
    },
    { refresh },
  ] as const;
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
