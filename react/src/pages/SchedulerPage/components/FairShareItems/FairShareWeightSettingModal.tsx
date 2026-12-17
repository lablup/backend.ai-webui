/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { FairShareWeightSettingModal_BulkModifyDomainWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_BulkModifyDomainWeightMutation.graphql';
import { FairShareWeightSettingModal_BulkModifyProjectWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_BulkModifyProjectWeightMutation.graphql';
import { FairShareWeightSettingModal_BulkModifyUserWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_BulkModifyUserWeightMutation.graphql';
import { FairShareWeightSettingModal_DomainFragment$key } from '../../../../__generated__/FairShareWeightSettingModal_DomainFragment.graphql';
import { FairShareWeightSettingModal_ModifyDomainWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_ModifyDomainWeightMutation.graphql';
import { FairShareWeightSettingModal_ModifyProjectWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_ModifyProjectWeightMutation.graphql';
import { FairShareWeightSettingModal_ModifyUserWeightMutation } from '../../../../__generated__/FairShareWeightSettingModal_ModifyUserWeightMutation.graphql';
import { FairShareWeightSettingModal_ProjectFragment$key } from '../../../../__generated__/FairShareWeightSettingModal_ProjectFragment.graphql';
import { FairShareWeightSettingModal_ResourceGroupFragment$key } from '../../../../__generated__/FairShareWeightSettingModal_ResourceGroupFragment.graphql';
import { FairShareWeightSettingModal_UserFragment$key } from '../../../../__generated__/FairShareWeightSettingModal_UserFragment.graphql';
import { App } from '../../../../app-shim';
import { Form, FormInstance } from '../../../../form-engine';
import DomainResourceGroupAlert from './DomainResourceGroupAlert';
import ProjectResourceGroupAlert from './ProjectResourceGroupAlert';
import UserResourceGroupAlert from './UserResourceGroupAlert';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBulkEditFormItem,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  BAITokenList,
  useBAILogger,
  BAINumberInput,
  BAITextInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface FairShareWeightSettingModalProps extends BAIModalProps {
  resourceGroupFrgmt?: FairShareWeightSettingModal_ResourceGroupFragment$key | null;
  domainFairShareFrgmt?: FairShareWeightSettingModal_DomainFragment$key | null;
  projectFairShareFrgmt?: FairShareWeightSettingModal_ProjectFragment$key | null;
  userFairShareFrgmt?: FairShareWeightSettingModal_UserFragment$key | null;
  onRequestClose?: (success: boolean) => void;
}

interface WeightFormValues {
  targetName: string;
  weight?: number | null;
}

// A weight is more than 0, and the input minimum cannot leave 0 out.
const MIN_WEIGHT = 0.0001;

/** `null` leaves the weight to the default weight of the scheduling profile. */
const toDecimal = (weight: number | null | undefined) =>
  _.isNil(weight) ? null : String(weight);

const FairShareWeightSettingModal: React.FC<
  FairShareWeightSettingModalProps
> = ({
  domainFairShareFrgmt,
  projectFairShareFrgmt,
  userFairShareFrgmt,
  resourceGroupFrgmt,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { token } = useTheme();
  const { message } = App.useApp();

  const resourceGroup = useFragment(
    graphql`
      fragment FairShareWeightSettingModal_ResourceGroupFragment on ResourceGroup {
        entityId
        name
        schedulingProfile {
          scheduler
        }
      }
    `,
    resourceGroupFrgmt,
  );

  const domainsFairShares = useFragment(
    graphql`
      fragment FairShareWeightSettingModal_DomainFragment on DomainFairShare
      @relay(plural: true) {
        domainId
        weight
        domain {
          name
        }
        ...DomainResourceGroupAlertFragment
      }
    `,
    domainFairShareFrgmt,
  );
  const projectFairShares = useFragment(
    graphql`
      fragment FairShareWeightSettingModal_ProjectFragment on ProjectFairShare
      @relay(plural: true) {
        projectId
        weight
        project {
          name
        }
        ...ProjectResourceGroupAlertFragment
      }
    `,
    projectFairShareFrgmt,
  );
  const userFairShares = useFragment(
    graphql`
      fragment FairShareWeightSettingModal_UserFragment on UserFairShare
      @relay(plural: true) {
        userId
        projectId
        weight
        user {
          email
        }
        project {
          domainId
        }
      }
    `,
    userFairShareFrgmt,
  );

  const [commitModifyDomainWeight, isInflightCommitModifyDomainWeight] =
    useMutation<FairShareWeightSettingModal_ModifyDomainWeightMutation>(graphql`
      mutation FairShareWeightSettingModal_ModifyDomainWeightMutation(
        $input: UpsertDomainFairShareWeightInput!
      ) {
        upsertDomainFairShareWeight(input: $input) {
          id
          weight
          effectiveWeight
          updatedAt
        }
      }
    `);

  const [commitBulkModifyDomainWeight, isInflightBulkModifyDomainWeight] =
    useMutation<FairShareWeightSettingModal_BulkModifyDomainWeightMutation>(
      graphql`
        mutation FairShareWeightSettingModal_BulkModifyDomainWeightMutation(
          $input: AtomicBulkUpsertDomainFairShareWeightsInput!
        ) {
          atomicBulkUpsertDomainFairShareWeights(input: $input) {
            id
            weight
            effectiveWeight
            updatedAt
          }
        }
      `,
    );

  const [commitModifyProjectWeight, isInflightCommitModifyProjectWeight] =
    useMutation<FairShareWeightSettingModal_ModifyProjectWeightMutation>(
      graphql`
        mutation FairShareWeightSettingModal_ModifyProjectWeightMutation(
          $input: UpsertProjectFairShareWeightInput!
        ) {
          upsertProjectFairShareWeight(input: $input) {
            id
            weight
            effectiveWeight
            updatedAt
          }
        }
      `,
    );

  const [commitBulkModifyProjectWeight, isInflightBulkModifyProjectWeight] =
    useMutation<FairShareWeightSettingModal_BulkModifyProjectWeightMutation>(
      graphql`
        mutation FairShareWeightSettingModal_BulkModifyProjectWeightMutation(
          $input: AtomicBulkUpsertProjectFairShareWeightsInput!
        ) {
          atomicBulkUpsertProjectFairShareWeights(input: $input) {
            id
            weight
            effectiveWeight
            updatedAt
          }
        }
      `,
    );

  const [commitModifyUserWeight, isInflightCommitModifyUserWeight] =
    useMutation<FairShareWeightSettingModal_ModifyUserWeightMutation>(graphql`
      mutation FairShareWeightSettingModal_ModifyUserWeightMutation(
        $input: UpsertUserFairShareWeightInput!
      ) {
        upsertUserFairShareWeight(input: $input) {
          id
          weight
          effectiveWeight
          updatedAt
        }
      }
    `);

  const [commitBulkModifyUserWeight, isInflightBulkModifyUserWeight] =
    useMutation<FairShareWeightSettingModal_BulkModifyUserWeightMutation>(
      graphql`
        mutation FairShareWeightSettingModal_BulkModifyUserWeightMutation(
          $input: AtomicBulkUpsertUserFairShareWeightsInput!
        ) {
          atomicBulkUpsertUserFairShareWeights(input: $input) {
            id
            weight
            effectiveWeight
            updatedAt
          }
        }
      `,
    );

  const isBulkEdit =
    (domainsFairShares?.length || 0) > 1 ||
    (projectFairShares?.length || 0) > 1 ||
    (userFairShares?.length || 0) > 1 ||
    false;

  const editTarget =
    !_.isEmpty(domainsFairShares) && domainsFairShares
      ? 'domain'
      : !_.isEmpty(projectFairShares) && projectFairShares
        ? 'project'
        : 'user';

  const targetNames: Array<string> =
    editTarget === 'domain'
      ? _.map(domainsFairShares, (row) => row.domain?.name || '')
      : editTarget === 'project'
        ? _.map(projectFairShares, (row) => row.project?.name || '')
        : _.map(userFairShares, (row) => row.user?.email || '');

  const initialWeight =
    domainsFairShares?.[0]?.weight ??
    projectFairShares?.[0]?.weight ??
    userFairShares?.[0]?.weight;

  const INITIAL_FORM_VALUES: WeightFormValues = {
    targetName: targetNames[0] ?? '',
    // An empty weight uses the default weight.
    weight:
      isBulkEdit || _.isNil(initialWeight) ? undefined : Number(initialWeight),
  };

  const resourceGroupId = resourceGroup?.entityId ?? '';

  const positiveWeightRule = {
    validator: (_rule: unknown, value: number | null | undefined) =>
      _.isNil(value) || value > 0
        ? Promise.resolve()
        : Promise.reject(new Error(t('fairShare.WeightMustBePositive'))),
  };

  const formRef = useRef<FormInstance<WeightFormValues>>(null);

  const handleCompleted =
    (isSuccess: (res: unknown) => boolean) =>
    (res: unknown, errors: ReadonlyArray<{ message: string }> | null) => {
      if (errors && errors.length > 0) {
        for (const error of errors) {
          message.error(error.message);
          logger.error(error.message);
        }
        return;
      }
      if (!isSuccess(res)) {
        message.error(t('dialog.ErrorOccurred'));
        return;
      }
      message.success(t('fairShare.FairShareSettingsSuccessfullyUpdated'));
      onRequestClose?.(true);
    };
  const handleError = (error: Error) => {
    message.error(error.message);
    logger.error(error);
  };

  const handleOk = () => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        // In a bulk edit an untouched weight keeps the weight of each row.
        const weightOf = (current: string | null | undefined) =>
          _.isUndefined(values.weight)
            ? (current ?? null)
            : toDecimal(values.weight);
        const common = {
          onCompleted: handleCompleted((res) =>
            _.some(_.values(res as object), (value) => !_.isNil(value)),
          ),
          onError: handleError,
        };
        if (isBulkEdit) {
          editTarget === 'domain' &&
            commitBulkModifyDomainWeight({
              variables: {
                input: {
                  resourceGroupId,
                  items: _.map(domainsFairShares, (row) => ({
                    domainId: row.domainId,
                    weight: weightOf(row.weight),
                  })),
                },
              },
              ...common,
            });
          editTarget === 'project' &&
            commitBulkModifyProjectWeight({
              variables: {
                input: {
                  resourceGroupId,
                  items: _.map(projectFairShares, (row) => ({
                    projectId: row.projectId,
                    weight: weightOf(row.weight),
                  })),
                },
              },
              ...common,
            });
          editTarget === 'user' &&
            commitBulkModifyUserWeight({
              variables: {
                input: {
                  resourceGroupId,
                  items: _.map(userFairShares, (row) => ({
                    userId: row.userId,
                    projectId: row.projectId,
                    weight: weightOf(row.weight),
                  })),
                },
              },
              ...common,
            });
        } else {
          editTarget === 'domain' &&
            domainsFairShares?.[0] &&
            commitModifyDomainWeight({
              variables: {
                input: {
                  resourceGroupId,
                  domainId: domainsFairShares[0].domainId,
                  weight: toDecimal(values.weight),
                },
              },
              ...common,
            });
          editTarget === 'project' &&
            projectFairShares?.[0] &&
            commitModifyProjectWeight({
              variables: {
                input: {
                  resourceGroupId,
                  projectId: projectFairShares[0].projectId,
                  weight: toDecimal(values.weight),
                },
              },
              ...common,
            });
          editTarget === 'user' &&
            userFairShares?.[0] &&
            commitModifyUserWeight({
              variables: {
                input: {
                  resourceGroupId,
                  userId: userFairShares[0].userId,
                  projectId: userFairShares[0].projectId,
                  weight: toDecimal(values.weight),
                },
              },
              ...common,
            });
        }
      })
      .catch((error) => {
        logger.error(error);
      });
  };

  const targetLabel =
    editTarget === 'domain'
      ? t('fairShare.Domain')
      : editTarget === 'project'
        ? t('fairShare.Name')
        : t('fairShare.Email');

  return (
    <BAIModal
      title={t('fairShare.FairShareSettingTitleWithName', {
        name:
          editTarget === 'domain'
            ? t('fairShare.Domain')
            : editTarget === 'project'
              ? t('fairShare.Project')
              : t('fairShare.User'),
      })}
      {...modalProps}
      onCancel={() => onRequestClose?.(false)}
      okButtonProps={{
        loading:
          isInflightCommitModifyDomainWeight ||
          isInflightBulkModifyDomainWeight ||
          isInflightCommitModifyProjectWeight ||
          isInflightBulkModifyProjectWeight ||
          isInflightCommitModifyUserWeight ||
          isInflightBulkModifyUserWeight,
      }}
      onOk={handleOk}
    >
      <Suspense fallback={<BAISkeleton />}>
        {resourceGroup &&
          resourceGroup.schedulingProfile?.scheduler !== 'fair-share' && (
            <Banner
              role="alert"
              status="warning"
              title={t('fairShare.SchedulerDoesNotAppliedToResourceGroup', {
                resourceGroup: resourceGroup.name,
              })}
              style={{ marginBottom: token('--spacing-5') }}
            />
          )}
        {!isBulkEdit && domainsFairShares?.[0] && (
          <DomainResourceGroupAlert
            domainFairShareFrgmt={domainsFairShares[0]}
            isModalOpen={modalProps?.open ?? false}
            style={{ marginBottom: token('--spacing-5') }}
          />
        )}
        {!isBulkEdit && projectFairShares?.[0] && (
          <ProjectResourceGroupAlert
            projectFairShareFrgmt={projectFairShares[0]}
            isModalOpen={modalProps?.open ?? false}
            style={{ marginBottom: token('--spacing-5') }}
          />
        )}
        {!isBulkEdit && userFairShares?.[0] && (
          <UserResourceGroupAlert
            isModalOpen={modalProps?.open ?? false}
            resourceGroupId={resourceGroupId}
            domainId={userFairShares[0].project?.domainId ?? ''}
            projectId={userFairShares[0].projectId}
            style={{ marginBottom: token('--spacing-5') }}
          />
        )}
        <Banner
          role="status"
          status="info"
          title={t('fairShare.FairShareSettingDescription')}
          style={{ marginBottom: token('--spacing-5') }}
        />
        <Form
          ref={formRef}
          layout="vertical"
          initialValues={INITIAL_FORM_VALUES}
        >
          <Form.Item label={targetLabel} name="targetName">
            {isBulkEdit ? (
              <BAITokenList items={targetNames} />
            ) : (
              <BAITextInput aria-label={targetLabel} disabled />
            )}
          </Form.Item>
          {isBulkEdit ? (
            <BAIBulkEditFormItem
              showClear
              label={
                <BAIFlex gap="xxs">
                  {t('fairShare.Weight')}
                  <BAIQuestionIconWithTooltip
                    title={t('fairShare.WeightDescription')}
                  ></BAIQuestionIconWithTooltip>
                </BAIFlex>
              }
              name="weight"
              rules={[positiveWeightRule]}
            >
              <BAINumberInput
                width="100%"
                aria-label={t('fairShare.Weight')}
                min={MIN_WEIGHT}
                step={0.1}
              />
            </BAIBulkEditFormItem>
          ) : (
            <Form.Item
              label={
                <BAIFlex gap="xxs">
                  {t('fairShare.Weight')}
                  <BAIQuestionIconWithTooltip
                    title={t('fairShare.WeightDescription')}
                  ></BAIQuestionIconWithTooltip>
                </BAIFlex>
              }
              name="weight"
              rules={[positiveWeightRule]}
            >
              <BAINumberInput
                width="100%"
                aria-label={t('fairShare.Weight')}
                min={MIN_WEIGHT}
                step={0.1}
              />
            </Form.Item>
          )}
        </Form>
      </Suspense>
    </BAIModal>
  );
};

export default FairShareWeightSettingModal;
