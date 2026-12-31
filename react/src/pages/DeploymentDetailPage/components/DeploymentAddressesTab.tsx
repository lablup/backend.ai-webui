/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddButtonQuery } from '../../../__generated__/DeploymentAddressAddButtonQuery.graphql';
import type {
  DeploymentAddressTableQuery,
  IngressFrontendOrderBy,
} from '../../../__generated__/DeploymentAddressTableQuery.graphql';
import type { DeploymentAddressesTab_deployment$key } from '../../../__generated__/DeploymentAddressesTab_deployment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import DeploymentAddressAddButton, {
  deploymentAddressAddButtonQuery,
} from './DeploymentAddressAddButton';
import {
  deploymentAddressTableQuery,
  default as DeploymentAddressTable,
} from './DeploymentAddressTable';
import { BAICard, BAIFlex, BAISkeleton, BAIText } from 'backend.ai-ui';
import { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useRelayEnvironment,
} from 'react-relay';

interface DeploymentAddressesTabProps {
  deploymentId: string;
  deploymentFrgmt: DeploymentAddressesTab_deployment$key;
  onAdded: () => void;
}

const DeploymentAddressesTab: React.FC<DeploymentAddressesTabProps> = ({
  deploymentId,
  deploymentFrgmt,
  onAdded,
}) => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);
  const [needsAppsRead, setNeedsAppsRead] = useState(false);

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
  // Reads again into the same records, so a failed read keeps what is on screen.
  const reread = () => {
    fetchQuery<DeploymentAddressTableQuery>(
      environment,
      deploymentAddressTableQuery,
      deferredVariables,
      { fetchPolicy: 'network-only' },
    ).subscribe({
      complete: () => setNeedsRead(false),
      error: () => setNeedsRead(true),
    });
    // The Add button reads the apps of the deployment again too.
    fetchQuery<DeploymentAddressAddButtonQuery>(
      environment,
      deploymentAddressAddButtonQuery,
      { deploymentId },
      { fetchPolicy: 'network-only' },
    ).subscribe({
      complete: () => setNeedsAppsRead(false),
      error: () => setNeedsAppsRead(true),
    });
  };

  return (
    <BAICard
      title={t('ingressGatewayGroup.Addresses')}
      extra={
        // No button shows until the permission is known.
        <Suspense fallback={null}>
          <DeploymentAddressAddButton
            deploymentId={deploymentId}
            onAdded={() => {
              // The newest address is on the first page.
              page.setTablePaginationOption({ current: 1 });
              reread();
              onAdded();
            }}
            onAppTaken={reread}
          />
        </Suspense>
      }
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIText type="secondary">
          {t('appAddress.AccessTokensOnDetail')}
        </BAIText>
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            <DeploymentAddressTable
              variables={deferredVariables}
              projectName={project?.name}
              page={page}
              isLoading={deferredVariables !== variables}
              needsRead={needsRead || needsAppsRead}
              onReread={reread}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAIFlex>
    </BAICard>
  );
};

export default DeploymentAddressesTab;
