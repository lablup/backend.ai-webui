/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ModelDeploymentScope,
  useModelDeploymentsOfRowsQuery,
} from '../../__generated__/useModelDeploymentsOfRowsQuery.graphql';
import { useBAILogger } from 'backend.ai-ui';
import { useEffect, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';
import { createOperationDescriptor, getRequest } from 'relay-runtime';

const query = graphql`
  query useModelDeploymentsOfRowsQuery(
    $scope: ModelDeploymentScope!
    $filter: ScopedModelDeploymentFilter
    $limit: Int
  ) {
    scopedModelDeployments(scope: $scope, filter: $filter, limit: $limit) {
      items {
        ...BAIModelDeploymentNodes_modelDeployments
      }
    }
  }
`;

/**
 * The model deployments of the model deployment rows of a deployment table.
 * Never suspends or throws: the table keeps its rows while this loads or fails.
 * `failedIds` are the model rows whose last lookup failed.
 */
export const useModelDeploymentsOfRows = ({
  scope,
  rows,
  enabled,
  fetchKey,
}: {
  scope: ModelDeploymentScope;
  rows: ReadonlyArray<{
    readonly entityId: string;
    readonly managedBy?: string | null;
  }>;
  /** False while nothing shows what a model deployment holds. */
  enabled: boolean;
  fetchKey?: string;
}) => {
  'use memo';
  const environment = useRelayEnvironment();
  const { logger } = useBAILogger();
  const [items, setItems] =
    useState<
      NonNullable<
        useModelDeploymentsOfRowsQuery['response']['scopedModelDeployments']
      >['items']
    >();
  const [failedRequest, setFailedRequest] = useState<string | null>(null);
  const ids = enabled
    ? rows
        .filter((row) => row.managedBy === 'MODEL_DEPLOYMENT')
        .map((row) => row.entityId)
    : [];
  // A string, so that the effect runs again only when the request changes.
  const request = ids.length
    ? JSON.stringify({
        scope,
        filter: { entityId: { in: ids } },
        limit: ids.length,
      })
    : null;

  useEffect(() => {
    if (!request) return;
    const variables: useModelDeploymentsOfRowsQuery['variables'] =
      JSON.parse(request);
    // Keeps the records the table reads from being garbage collected.
    const retained = environment.retain(
      createOperationDescriptor(getRequest(query), variables),
    );
    const subscription = fetchQuery<useModelDeploymentsOfRowsQuery>(
      environment,
      query,
      variables,
    ).subscribe({
      next: (response) => {
        setItems(response.scopedModelDeployments?.items);
        setFailedRequest(response.scopedModelDeployments ? null : request);
      },
      error: (error: Error) => {
        logger.error('Failed to read the model deployments', error);
        setFailedRequest(request);
      },
    });
    return () => {
      subscription.unsubscribe();
      retained.dispose();
    };
  }, [request, fetchKey, environment, logger]);

  return {
    modelDeployments: items,
    failedIds: new Set(request && failedRequest === request ? ids : []),
  };
};
