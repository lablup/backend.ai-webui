/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupFairShareSettingModalFragment$key } from '../../../../__generated__/ResourceGroupFairShareSettingModalFragment.graphql';
import { ResourceGroupFairShareSettingModalMutation } from '../../../../__generated__/ResourceGroupFairShareSettingModalMutation.graphql';
import { ResourceGroupFairShareSettingModalWeightsMutation } from '../../../../__generated__/ResourceGroupFairShareSettingModalWeightsMutation.graphql';
import { App } from '../../../../app-shim';
import { Form, FormInstance } from '../../../../form-engine';
import { useResourceSlotsDetails } from '../../../../hooks/backendai';
import { Banner } from '@lablup/ui-common/Banner';
import { Grid } from '@lablup/ui-common/Grid';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIQuestionIconWithTooltip,
  useBAILogger,
  BAINumberInput,
  BAITextInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface ResourceGroupFairShareTableProps extends BAIModalProps {
  resourceGroupNodeFrgmt: ResourceGroupFairShareSettingModalFragment$key | null;
  onRequestClose?: (success: boolean) => void;
}

interface FairShareSettingFormValues {
  profileName: string;
  halfLifeDays: number;
  lookbackDays: number;
  defaultWeight: number;
  resourceWeights: Record<string, number | null | undefined>;
}

// A weight is more than 0, and the input minimum cannot leave 0 out.
const MIN_WEIGHT = 0.0001;

const ResourceGroupFairShareSettingModal: React.FC<
  ResourceGroupFairShareTableProps
> = ({ resourceGroupNodeFrgmt, onRequestClose, ...modalProps }) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const { logger } = useBAILogger();
  const { message } = App.useApp();

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupFairShareSettingModalFragment on ResourceGroup {
        name
        resourceInfo {
          capacity {
            slotName
          }
        }
        schedulingProfile {
          entityId
          name
          fairShare {
            halfLifeDays
            lookbackDays
            defaultWeight
            resourceWeights {
              slotName
              weight
            }
          }
          resourceGroups(limit: 1) {
            totalCount
          }
        }
      }
    `,
    resourceGroupNodeFrgmt,
  );
  const profile = resourceGroup?.schedulingProfile;

  const [commitUpdateProfile, isInflightUpdateProfile] =
    useMutation<ResourceGroupFairShareSettingModalMutation>(graphql`
      mutation ResourceGroupFairShareSettingModalMutation(
        $id: UUID!
        $input: UpdateSchedulingProfileInput!
      ) {
        updateSchedulingProfile(id: $id, input: $input) {
          id
          fairShare {
            halfLifeDays
            lookbackDays
            defaultWeight
          }
        }
      }
    `);

  const [commitReplaceWeights, isInflightReplaceWeights] =
    useMutation<ResourceGroupFairShareSettingModalWeightsMutation>(graphql`
      mutation ResourceGroupFairShareSettingModalWeightsMutation(
        $id: UUID!
        $input: ReplaceSchedulingProfileFairShareWeightsInput!
      ) {
        replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {
          id
          fairShare {
            resourceWeights {
              slotName
              weight
            }
          }
        }
      }
    `);

  const formRef = useRef<FormInstance<FairShareSettingFormValues>>(null);

  // A slot with no weight is left empty and uses the default weight.
  const weightBySlot = _.mapValues(
    _.keyBy(profile?.fairShare?.resourceWeights, 'slotName'),
    (entry) => Number(entry.weight),
  );
  const slotNames = _.uniq([
    ..._.map(resourceGroup?.resourceInfo?.capacity, 'slotName'),
    ..._.keys(weightBySlot),
  ]);

  const INITIAL_FORM_VALUES: FairShareSettingFormValues = {
    profileName: profile?.name ?? '',
    halfLifeDays: profile?.fairShare?.halfLifeDays ?? 7,
    lookbackDays: profile?.fairShare?.lookbackDays ?? 28,
    defaultWeight: Number(profile?.fairShare?.defaultWeight ?? 1),
    resourceWeights: weightBySlot,
  };

  // The profile values are already saved when the weights request fails.
  const handleWeightsError = (reason: string) => {
    message.error(
      t('fairShare.ProfileSavedButWeightsFailed', { message: reason }),
    );
    logger.error(reason);
  };
  const positiveWeightRule = {
    validator: (_rule: unknown, value: number | null | undefined) =>
      _.isNil(value) || value > 0
        ? Promise.resolve()
        : Promise.reject(new Error(t('fairShare.WeightMustBePositive'))),
  };
  const handleError = (error: Error) => {
    message.error(error.message);
    logger.error(error);
  };

  return (
    <BAIModal
      title={t('fairShare.FairShareSettingTitleWithName', {
        name: t('fairShare.ResourceGroup'),
      })}
      onCancel={() => onRequestClose?.(false)}
      onOk={() => {
        if (!profile) return;
        formRef.current
          ?.validateFields()
          .then((values) => {
            commitUpdateProfile({
              variables: {
                id: profile.entityId,
                input: {
                  fairShare: {
                    halfLifeDays: values.halfLifeDays,
                    lookbackDays: values.lookbackDays,
                    defaultWeight: String(values.defaultWeight),
                  },
                },
              },
              onCompleted: (_res, errors) => {
                if (errors && errors.length > 0) {
                  _.forEach(errors, (error) => message.error(error.message));
                  return;
                }
                commitReplaceWeights({
                  variables: {
                    id: profile.entityId,
                    input: {
                      weights: _.map(
                        _.pickBy(values.resourceWeights, (weight) =>
                          _.isNumber(weight),
                        ),
                        (weight, slotName) => ({
                          slotName,
                          weight: String(weight),
                        }),
                      ),
                    },
                  },
                  onCompleted: (_weightsRes, weightsErrors) => {
                    if (weightsErrors && weightsErrors.length > 0) {
                      handleWeightsError(weightsErrors[0].message);
                      return;
                    }
                    message.success(
                      t('fairShare.FairShareSettingsSuccessfullyUpdated'),
                    );
                    onRequestClose?.(true);
                  },
                  onError: (error) => handleWeightsError(error.message),
                });
              },
              onError: handleError,
            });
          })
          .catch((error) => {
            logger.error(error);
          });
      }}
      okButtonProps={{
        loading: isInflightUpdateProfile || isInflightReplaceWeights,
        disabled: !profile,
      }}
      {...modalProps}
    >
      <Banner
        role="status"
        status="warning"
        title={t('fairShare.SchedulingProfileSharedNotice', {
          count: profile?.resourceGroups?.totalCount ?? 0,
          profile: profile?.name ?? '',
        })}
        style={{ marginBottom: token('--spacing-5') }}
      />
      <Banner
        role="status"
        status="info"
        title={t('fairShare.FairShareSettingDescription')}
        style={{ marginBottom: token('--spacing-5') }}
      />
      <Form ref={formRef} layout="vertical" initialValues={INITIAL_FORM_VALUES}>
        <Form.Item label={t('fairShare.SchedulingProfile')} name="profileName">
          <BAITextInput
            aria-label={t('fairShare.SchedulingProfile')}
            disabled
          />
        </Form.Item>
        <Grid columns={2} columnGap={6} rowGap={4} align="start" width="100%">
          <Form.Item
            style={{ minWidth: 0 }}
            label={
              <BAIFlex gap="xxs">
                {t('fairShare.HalfLifeDays')}
                <BAIQuestionIconWithTooltip
                  title={t('fairShare.HalfLifeDaysDescription')}
                />
              </BAIFlex>
            }
            name="halfLifeDays"
            rules={[
              {
                required: true,
                message: t('fairShare.PleaseInputFieldWithFieldName', {
                  field: t('fairShare.HalfLifeDays'),
                }),
              },
              {
                validator: (_, value) => {
                  if (value % 1 !== 0) {
                    return Promise.reject(
                      new Error(t('error.OnlyIntegersAreAllowed')),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('fairShare.HalfLifeDays')}
              min={1}
              step={1}
              units={t('fairShare.Days')}
            />
          </Form.Item>
          <Form.Item
            style={{ minWidth: 0 }}
            label={
              <BAIFlex gap="xxs">
                {t('fairShare.LookbackDays')}
                <BAIQuestionIconWithTooltip
                  title={t('fairShare.LookbackDaysDescription')}
                />
              </BAIFlex>
            }
            name="lookbackDays"
            rules={[
              {
                required: true,
                message: t('fairShare.PleaseInputFieldWithFieldName', {
                  field: t('fairShare.LookbackDays'),
                }),
              },
              {
                validator: (_, value) => {
                  if (value % 1 !== 0) {
                    return Promise.reject(
                      new Error(t('error.OnlyIntegersAreAllowed')),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('fairShare.LookbackDays')}
              min={1}
              step={1}
              units={t('fairShare.Days')}
            />
          </Form.Item>
          <Form.Item
            style={{ minWidth: 0 }}
            label={
              <BAIFlex gap="xxs">
                {t('fairShare.DefaultWeight')}
                <BAIQuestionIconWithTooltip
                  title={t('fairShare.DefaultWeightDescription')}
                />
              </BAIFlex>
            }
            name="defaultWeight"
            rules={[
              {
                required: true,
                message: t('fairShare.PleaseInputFieldWithFieldName', {
                  field: t('fairShare.DefaultWeight'),
                }),
              },
              positiveWeightRule,
            ]}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('fairShare.DefaultWeight')}
              min={MIN_WEIGHT}
              step={0.1}
            />
          </Form.Item>
        </Grid>
        <Form.Item
          label={
            <BAIFlex gap="xxs">
              {t('fairShare.ResourceWeights')}
              <BAIQuestionIconWithTooltip
                title={t('fairShare.ResourceWeightsDescription')}
              />
            </BAIFlex>
          }
          hidden={_.isEmpty(slotNames)}
        >
          <BAICard
            styles={{
              body: { paddingBottom: 0, paddingTop: token('--spacing-4') },
            }}
          >
            <Grid
              columns={2}
              columnGap={6}
              rowGap={4}
              align="start"
              width="100%"
            >
              {_.map(slotNames, (slotName) => {
                const weightLabel =
                  _.get(mergedResourceSlots, slotName)?.description ||
                  _.upperCase(slotName);
                return (
                  <Form.Item
                    key={slotName}
                    style={{ minWidth: 0 }}
                    label={weightLabel}
                    name={['resourceWeights', slotName]}
                    rules={[positiveWeightRule]}
                  >
                    <BAINumberInput
                      width="100%"
                      aria-label={weightLabel}
                      placeholder={`${profile?.fairShare?.defaultWeight ?? ''} (${t('fairShare.UsingDefault')})`}
                      min={MIN_WEIGHT}
                      step={0.1}
                    />
                  </Form.Item>
                );
              })}
            </Grid>
          </BAICard>
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default ResourceGroupFairShareSettingModal;
