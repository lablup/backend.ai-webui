/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentAddressTableQuery,
  IngressFrontendOrderBy,
} from '../../../__generated__/DeploymentAddressTableQuery.graphql';
import type { DeploymentAddressesTab_deployment$key } from '../../../__generated__/DeploymentAddressesTab_deployment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import {
  deploymentAddressTableQuery,
  default as DeploymentAddressTable,
} from './DeploymentAddressTable';
import { BAICard, BAISkeleton } from 'backend.ai-ui';
import { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useRelayEnvironment } from 'react-relay';
import { createOperationDescriptor, getRequest } from 'relay-runtime';

interface DeploymentAddressesTabProps {
  deploymentId: string;
  deploymentFrgmt: DeploymentAddressesTab_deployment$key;
}

const DeploymentAddressesTab: React.FC<DeploymentAddressesTabProps> = ({
  deploymentId,
  deploymentFrgmt,
}) => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);

  const { project } = useFragment(
    graphql`
      fragment DeploymentAddressesTab_deployment on Deployment {
        project {
          name
        }
      }
    `,
    deploymentFrgmt,
  );

  const page = useBAIOffsetPageStateOnSearchParam<
    Record<string, never>,
    IngressFrontendOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['createdAt', 'subdomain', 'port', 'state'],
  });
  const variables: DeploymentAddressTableQuery['variables'] = {
    deploymentId,
    // The largest page the server gives.
    limit: Math.min(page.variables.limit, 100),
    offset: page.variables.offset,
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(variables);
  // Reads again into the same records. Only a response without errors is
  // written: a field error nulls `deployment`, which the page query reads too.
  const reread = () => {
    const operation = createOperationDescriptor(
      getRequest(deploymentAddressTableQuery),
      deferredVariables,
    );
    environment
      .getNetwork()
      .execute(operation.request.node.params, operation.request.variables, {
        force: true,
      })
      .subscribe({
        next: (response) => {
          const isWhole =
            'data' in response && !!response.data && !('errors' in response);
          if (isWhole) environment.commitPayload(operation, response.data);
          setNeedsRead(!isWhole);
        },
        error: () => setNeedsRead(true),
      });
  };

  return (
    <BAICard title={t('ingressGatewayGroup.Addresses')}>
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentAddressTable
            variables={deferredVariables}
            projectName={project?.name}
            page={page}
            isLoading={deferredVariables !== variables}
            needsRead={needsRead}
            onReread={reread}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentAddressesTab;
