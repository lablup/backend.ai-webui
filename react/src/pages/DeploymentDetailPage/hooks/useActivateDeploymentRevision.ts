/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useActivateDeploymentRevisionMutation } from '../../../__generated__/useActivateDeploymentRevisionMutation.graphql';
import { App } from '../../../app-shim';
import { useBAILogger } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

interface ActivationTarget {
  /** Revision UUID. */
  fieldId: string;
  revisionNumber: number;
}

/**
 * Applies a revision to a deployment and reports the outcome in a toast.
 * Resolves `true` once the manager accepts the request.
 */
export const useActivateDeploymentRevision = () => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();

  const [commitActivate] = useMutation<useActivateDeploymentRevisionMutation>(
    graphql`
      mutation useActivateDeploymentRevisionMutation(
        $input: ActivateRevisionInput!
      ) {
        activateDeploymentRevision(input: $input) {
          deployment {
            id
            currentRevisionId
            deployingRevisionId
            currentRevision {
              id
              fieldId
              revisionNumber
              ...DeploymentRevisionDetail_revision
            }
            deployingRevision {
              id
              fieldId
              revisionNumber
              ...DeploymentRevisionDetail_revision
            }
          }
          previousRevisionId
          activatedRevisionId
        }
      }
    `,
  );

  /** `deploymentId` is the deployment UUID. */
  return (deploymentId: string, revision: ActivationTarget) =>
    new Promise<boolean>((resolve) => {
      commitActivate({
        variables: {
          input: { deploymentId, revisionId: revision.fieldId },
        },
        onCompleted: (_res, errors) => {
          if (errors && errors.length > 0) {
            logger.error(errors[0]);
            message.error(errors[0]?.message || t('general.ErrorOccurred'));
            resolve(false);
            return;
          }
          message.success(
            t('deployment.ApplySuccess', {
              revisionNumber: revision.revisionNumber,
            }),
          );
          resolve(true);
        },
        onError: (error) => {
          logger.error(error);
          message.error(error?.message || t('general.ErrorOccurred'));
          resolve(false);
        },
      });
    });
};
