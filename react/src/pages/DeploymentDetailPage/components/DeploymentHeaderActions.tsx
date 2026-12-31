/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentHeaderActionsDeleteMutation } from '../../../__generated__/DeploymentHeaderActionsDeleteMutation.graphql';
import type { DeploymentHeaderActions_deployment$key } from '../../../__generated__/DeploymentHeaderActions_deployment.graphql';
import { App } from '../../../app-shim';
import DeploymentSettingModal from '../../../components/DeploymentSettingModal';
import { useWebUINavigate } from '../../../hooks';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import {
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  isDeploymentInStoppedCategory,
  useBAILogger,
} from 'backend.ai-ui';
import { EllipsisVertical, SquarePenIcon, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface DeploymentHeaderActionsProps {
  deploymentFrgmt: DeploymentHeaderActions_deployment$key;
  isPendingRefetch: boolean;
  /** `isAuto` tells a poll tick from a press of the refresh button. */
  onRefetch: (info?: { isAuto: boolean }) => void;
  /** Poll interval (ms) for the page query, or `null` to refresh on click only. */
  autoUpdateDelay?: number | null;
}

const DeploymentHeaderActions: React.FC<DeploymentHeaderActionsProps> = ({
  deploymentFrgmt,
  isPendingRefetch,
  onRefetch,
  autoUpdateDelay = null,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();

  const deployment = useFragment(
    graphql`
      fragment DeploymentHeaderActions_deployment on ModelDeployment {
        entityId
        metadata {
          name
          status
        }
        ...DeploymentSettingModal_deployment
      }
    `,
    deploymentFrgmt,
  );

  const [settingModalOpen, setSettingModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [commitDeleteMutation, isInFlightDeleteMutation] =
    useMutation<DeploymentHeaderActionsDeleteMutation>(graphql`
      mutation DeploymentHeaderActionsDeleteMutation(
        $input: DeleteDeploymentInput!
      ) {
        deleteModelDeployment(input: $input) {
          id
        }
      }
    `);

  const deploymentName = deployment.metadata.name ?? '';
  const isStopped = isDeploymentInStoppedCategory(deployment.metadata.status);

  const handleDelete = () => {
    commitDeleteMutation({
      variables: { input: { id: deployment.entityId } },
      onCompleted: (_response, errors) => {
        if (errors && errors.length > 0) {
          logger.error('Failed to delete deployment', errors);
          message.error(t('deployment.FailedToDeleteDeployment'));
          return;
        }
        message.success(t('deployment.DeploymentDeleted'));
        setIsDeleteModalOpen(false);
        webuiNavigate(buildProjectPath('deployments'));
      },
      onError: (error) => {
        logger.error('Failed to delete deployment', error);
        message.error(t('deployment.FailedToDeleteDeployment'));
      },
    });
  };

  return (
    <>
      <BAIFlex gap="xs" align="center">
        <BAIFetchKeyButton
          loading={isPendingRefetch}
          value=""
          onChange={(_fetchKey, info) => onRefetch(info)}
          autoUpdateDelay={autoUpdateDelay}
        />
        <ButtonGroup label={t('general.Control')}>
          <BAIButton
            icon={<SquarePenIcon />}
            disabled={isStopped}
            action={async () => {
              setSettingModalOpen(true);
            }}
          >
            {t('button.Edit')}
          </BAIButton>
          <DropdownMenu
            button={{
              label: t('button.More'),
              icon: <EllipsisVertical size="1em" />,
              isIconOnly: true,
            }}
            hasChevron={false}
            // At the row's right edge the default start alignment clips the
            // panel's label (FR-3894).
            placement="below"
            alignment="end"
            items={[
              {
                label: t('deployment.DeleteDeployment'),
                icon: <Trash2 size="1em" />,
                variant: 'destructive',
                isDisabled: isStopped || isInFlightDeleteMutation,
                onClick: () => setIsDeleteModalOpen(true),
              },
            ]}
          />
        </ButtonGroup>
      </BAIFlex>
      <DeploymentSettingModal
        open={settingModalOpen}
        deploymentFrgmt={deployment}
        onRequestClose={(success) => {
          setSettingModalOpen(false);
          if (success) onRefetch();
        }}
      />
      <BAIDeleteConfirmModal
        open={isDeleteModalOpen}
        title={t('deployment.DeleteDeployment')}
        target={t('deployment.Deployment')}
        items={
          deploymentName ? [{ key: deploymentName, label: deploymentName }] : []
        }
        confirmText={deploymentName}
        requireConfirmInput
        inputProps={{ placeholder: deploymentName }}
        okButtonProps={{ loading: isInFlightDeleteMutation }}
        onOk={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};

export default DeploymentHeaderActions;
