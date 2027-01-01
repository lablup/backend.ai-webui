/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentLogButton_deployment$key } from '../../../__generated__/DeploymentLogButton_deployment.graphql';
import { BAIButton, BAIUnmountAfterClose } from 'backend.ai-ui';
import { ScrollText } from 'lucide-react';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

// Keeps the log viewer (@melloware/react-logviewer) out of the boot bundle.
const DeploymentLogModal = React.lazy(() => import('./DeploymentLogModal'));

/** Opens the logs of the replicas of a deployment. */
const DeploymentLogButton: React.FC<{
  deploymentFrgmt: DeploymentLogButton_deployment$key;
}> = ({ deploymentFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const deployment = useFragment(
    graphql`
      fragment DeploymentLogButton_deployment on Deployment {
        ...DeploymentLogModal_deployment
      }
    `,
    deploymentFrgmt,
  );

  return (
    <>
      <BAIButton
        icon={<ScrollText size="1em" />}
        loading={isPending}
        onClick={() => startTransition(() => setIsOpen(true))}
      >
        {t('deployment.ViewLogs')}
      </BAIButton>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <DeploymentLogModal
            deploymentFrgmt={deployment}
            open={isOpen}
            onCancel={() => setIsOpen(false)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default DeploymentLogButton;
