/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SchedulerSettingModalQuery } from '../../../__generated__/SchedulerSettingModalQuery.graphql';
import type { SchedulerSettingModalUpdateMutation } from '../../../__generated__/SchedulerSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, FormInstance } from '../../../form-engine';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIQuestionIconWithTooltip,
  BAIModal,
  BAIModalProps,
  BAIFlex,
  BAICheckboxInput,
  BAINumberInput,
  BAISelect,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

const NUM_RETRIES_TO_SKIP_KEY = 'num_retries_to_skip';
// The profile list is one page; a deployment has a handful of profiles.
const SCHEDULING_PROFILE_LIMIT = 50;

interface SchedulerSettingModalProps extends BAIModalProps {
  onRequestClose: () => void;
}

interface SchedulerSettingFormValues {
  profileId?: string;
  num_retries_to_skip?: number | null;
  num_retries_to_skip_checkbox?: boolean;
}

const SchedulerSettingModalContent = ({
  onRequestClose,
  ...modalProps
}: SchedulerSettingModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const formRef = useRef<FormInstance<SchedulerSettingFormValues>>(null);
  const { message } = App.useApp();

  const { adminSchedulingProfiles } =
    useLazyLoadQuery<SchedulerSettingModalQuery>(
      graphql`
        query SchedulerSettingModalQuery($limit: Int!) {
          adminSchedulingProfiles(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              entityId
              name
              scheduler
              schedulerSettings
            }
          }
        }
      `,
      { limit: SCHEDULING_PROFILE_LIMIT },
      { fetchPolicy: 'network-only' },
    );
  const profiles = adminSchedulingProfiles.items;

  const [commitUpdate, isInFlightUpdate] =
    useMutation<SchedulerSettingModalUpdateMutation>(graphql`
      mutation SchedulerSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateSchedulingProfileInput!
      ) {
        updateSchedulingProfile(id: $id, input: $input) {
          id
          entityId
          schedulerSettings
          updatedAt
        }
      }
    `);

  const findProfile = (profileId: string | undefined) =>
    _.find(profiles, { entityId: profileId });

  const handleOk = () =>
    formRef.current
      ?.validateFields()
      .then((values) => {
        const profile = findProfile(values.profileId);
        if (!profile) return;
        const schedulerSettings = _.omit(
          (profile.schedulerSettings ?? {}) as Record<string, unknown>,
          NUM_RETRIES_TO_SKIP_KEY,
        );
        if (!values.num_retries_to_skip_checkbox) {
          const numRetriesToSkip = values.num_retries_to_skip ?? 0;
          if (
            _.toLower(profile.scheduler) !== 'fifo' &&
            numRetriesToSkip !== 0
          ) {
            message.error(t('settings.FifoOnly'));
            return;
          }
          schedulerSettings[NUM_RETRIES_TO_SKIP_KEY] = numRetriesToSkip;
        }
        commitUpdate({
          variables: {
            id: profile.entityId,
            input: { schedulerSettings },
          },
          onCompleted: (_response, errors) => {
            if (errors && errors.length > 0) {
              message.error(
                errors[0]?.message || t('settings.FailedToSaveSettings'),
              );
              return;
            }
            message.success(t('notification.SuccessfullyUpdated'));
            onRequestClose();
          },
          onError: (error) => {
            message.error(error?.message || t('settings.FailedToSaveSettings'));
          },
        });
      })
      .catch(() => {});

  return (
    <BAIModal
      {...modalProps}
      title={
        <BAIFlex align="center" gap="xxs">
          {t('settings.ConfigPerJobSchduler')}
          <BAIQuestionIconWithTooltip
            title={t('settings.ConfigPerJobSchdulerDescription')}
          />
        </BAIFlex>
      }
      confirmLoading={isInFlightUpdate}
      centered
      width={'auto'}
      onCancel={onRequestClose}
      onOk={handleOk}
      cancelText={t('button.Cancel')}
      okText={t('button.Save')}
      okButtonProps={{
        type: 'primary',
      }}
    >
      <Form ref={formRef} layout="vertical">
        <BAIFormItem
          label={t('settings.Scheduler')}
          name="profileId"
          required
          rules={[
            {
              required: true,
              message: t('settings.SchedulerRequired'),
            },
          ]}
          extra={
            <Text color="secondary" size="sm">
              {t('settings.SchedulerSelectComment')}
            </Text>
          }
        >
          <BAISelect
            showSearch={false}
            aria-label={t('settings.Scheduler')}
            onChange={(value) => {
              const numRetriesToSkip = _.get(
                findProfile(value as string)?.schedulerSettings,
                NUM_RETRIES_TO_SKIP_KEY,
              );
              formRef.current?.setFieldsValue({
                num_retries_to_skip: _.isNumber(numRetriesToSkip)
                  ? numRetriesToSkip
                  : null,
                num_retries_to_skip_checkbox: !_.isNumber(numRetriesToSkip),
              });
            }}
            options={_.map(profiles, (profile) => ({
              label: `${profile.name} (${profile.scheduler})`,
              value: profile.entityId,
            }))}
          />
        </BAIFormItem>
        <BAIFlex direction="column" align="start" style={{ width: '100%' }}>
          <Text weight="semibold">{t('settings.SchedulerOptions')}</Text>
          <BAIFormItem
            label={t('settings.SessionCreationRetries')}
            required
            style={{
              width: '100%',
            }}
          >
            <BAIFlex
              gap="sm"
              align="center"
              style={{
                width: '100%',
              }}
            >
              <Form.Item
                noStyle
                dependencies={['profileId', 'num_retries_to_skip_checkbox']}
              >
                {() => {
                  return (
                    <Form.Item
                      noStyle
                      name="num_retries_to_skip"
                      rules={[
                        {
                          validator: (_rule, value) => {
                            if (
                              formRef.current?.getFieldValue(
                                'num_retries_to_skip_checkbox',
                              ) === true
                            ) {
                              return Promise.resolve();
                            }
                            if (value === undefined || value === null) {
                              return Promise.reject(
                                t('data.explorer.ValueRequired'),
                              );
                            }
                            return Promise.resolve();
                          },
                        },
                      ]}
                    >
                      {/* No wrapper element: `Form.Item` clones its DIRECT
                          child, so a wrapper would absorb `value`/`onChange`. */}
                      <BAINumberInput
                        width="100%"
                        aria-label={t('settings.SessionCreationRetries')}
                        min={0}
                        max={1000}
                        disabled={
                          formRef.current?.getFieldValue(
                            'num_retries_to_skip_checkbox',
                          ) === true ||
                          formRef.current?.getFieldValue('profileId') ===
                            undefined
                        }
                      />
                    </Form.Item>
                  );
                }}
              </Form.Item>
              <Form.Item noStyle dependencies={['profileId']}>
                {() => (
                  <Form.Item
                    noStyle
                    name="num_retries_to_skip_checkbox"
                    valuePropName="checked"
                  >
                    <BAICheckboxInput
                      disabled={
                        formRef.current?.getFieldValue('profileId') ===
                        undefined
                      }
                      onChange={(checked) => {
                        if (checked) {
                          formRef.current?.setFieldsValue({
                            num_retries_to_skip: null,
                          });
                        }
                      }}
                    >
                      {t('settings.Unset')}
                    </BAICheckboxInput>
                  </Form.Item>
                )}
              </Form.Item>
            </BAIFlex>
          </BAIFormItem>
        </BAIFlex>
      </Form>
    </BAIModal>
  );
};

export default SchedulerSettingModalContent;
