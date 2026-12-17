/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  CreateResourcePolicyInput,
  ResourcePolicyV2SettingModalCreateMutation,
} from '../../../__generated__/ResourcePolicyV2SettingModalCreateMutation.graphql';
import { ResourcePolicyV2SettingModalFragment$key } from '../../../__generated__/ResourcePolicyV2SettingModalFragment.graphql';
import {
  ResourcePolicyV2SettingModalModifyMutation,
  UpdateResourcePolicyInput,
} from '../../../__generated__/ResourcePolicyV2SettingModalModifyMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, FormInstance } from '../../../form-engine';
import { convertToBinaryUnit } from '../../../helper';
import { MAX_CPU_QUOTA } from '../../../helper/const-vars';
import {
  useResourceSlots,
  useResourceSlotsDetails,
} from '../../../hooks/backendai';
import FormItemWithUnlimited from './FormItemWithUnlimited';
import { Card } from '@lablup/ui-common/Card';
import { Grid } from '@lablup/ui-common/Grid';
import { Icon } from '@lablup/ui-common/Icon';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIDynamicUnitInputNumber,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAINumberInput,
  BAISelect,
  BAITextInput,
  buildUpdateInput,
  SIGNED_32BIT_MAX_INT,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleHelp } from 'lucide-react';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// `allowSudo` is a tri-state: `null` is no restriction.
const SUDO_UNRESTRICTED = 'unrestricted';
const SUDO_ALLOW = 'allow';
const SUDO_DENY = 'deny';

const sudoToFormValue = (allowSudo: boolean | null | undefined) =>
  _.isNil(allowSudo) ? SUDO_UNRESTRICTED : allowSudo ? SUDO_ALLOW : SUDO_DENY;

const sudoFromFormValue = (value: string | undefined) =>
  value === SUDO_ALLOW ? true : value === SUDO_DENY ? false : null;

// The form key of each field of the update input.
const UPDATE_INPUT_FORM_KEYS: Record<string, string> = {
  defaultForUnspecified: 'default_for_unspecified',
  totalResourceSlots: 'total_resource_slots',
  maxContainersPerSession: 'max_containers_per_session',
  maxPendingSessionCount: 'max_pending_session_count',
  maxConcurrentSessions: 'max_concurrent_sessions',
  maxConcurrentSftpSessions: 'max_concurrent_sftp_sessions',
  maxTier: 'max_tier',
  allowSudo: 'allow_sudo',
  containerUidMin: 'container_uid_min',
  containerUidMax: 'container_uid_max',
  maxSessionCountPerModelSession: 'max_session_count_per_model_session',
  maxCustomizedImageCount: 'max_customized_image_count',
  maxConcurrentLogins: 'max_concurrent_logins',
  maxNetworkCount: 'max_network_count',
};

interface ResourcePolicyV2SettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  resourcePolicyFrgmt: ResourcePolicyV2SettingModalFragment$key | null;
  onOk: () => void;
  onCancel: () => void;
}

const ResourcePolicyV2SettingModal: React.FC<
  ResourcePolicyV2SettingModalProps
> = ({ resourcePolicyFrgmt = null, onOk, onCancel, ...baiModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const formRef = useRef<FormInstance>(null);
  const [resourceSlots] = useResourceSlots();
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const resourcePolicy = useFragment(
    graphql`
      fragment ResourcePolicyV2SettingModalFragment on ResourcePolicy {
        id
        entityId
        name
        defaultForUnspecified
        totalResourceSlots {
          slotName
          quantity
        }
        maxConcurrentSessions
        maxConcurrentSftpSessions
        maxContainersPerSession
        maxPendingSessionCount
        maxTier
        allowSudo
        containerUidMin
        containerUidMax
        maxSessionCountPerModelSession
        maxCustomizedImageCount
        maxConcurrentLogins
        maxNetworkCount
      }
    `,
    resourcePolicyFrgmt,
  );

  const [commitCreateResourcePolicy, isInFlightCommitCreateResourcePolicy] =
    useMutation<ResourcePolicyV2SettingModalCreateMutation>(graphql`
      mutation ResourcePolicyV2SettingModalCreateMutation(
        $input: CreateResourcePolicyInput!
      ) {
        adminCreateResourcePolicy(input: $input) {
          id
        }
      }
    `);

  const [commitModifyResourcePolicy, isInFlightCommitModifyResourcePolicy] =
    useMutation<ResourcePolicyV2SettingModalModifyMutation>(graphql`
      mutation ResourcePolicyV2SettingModalModifyMutation(
        $id: UUID!
        $input: UpdateResourcePolicyInput!
      ) {
        updateResourcePolicy(id: $id, input: $input) {
          id
          name
          createdAt
          defaultForUnspecified
          totalResourceSlots {
            slotName
            quantity
          }
          maxPendingSessionResourceSlots {
            slotName
            quantity
          }
          maxConcurrentSessions
          maxConcurrentSftpSessions
          maxContainersPerSession
          maxPendingSessionCount
          maxTier
          allowSudo
          containerUidMin
          containerUidMax
          maxSessionCountPerModelSession
          maxCustomizedImageCount
          maxConcurrentLogins
          maxNetworkCount
        }
      }
    `);

  // A slot the policy lists with no quantity is unlimited. A slot the policy
  // does not list follows `defaultForUnspecified`: 0 under `LIMITED`, no limit
  // under `UNLIMITED`. An unlimited slot has no number to prefill, so it is
  // left out and the field renders as "unlimited" (empty).
  const isLimitedByDefault =
    resourcePolicy?.defaultForUnspecified === 'LIMITED';
  const listedQuantities = _.fromPairs(
    _.map(resourcePolicy?.totalResourceSlots, (entry) => [
      entry.slotName,
      entry.quantity,
    ]),
  );
  const initialTotalResourceSlots: Record<string, string> = {};
  _.forEach(_.keys(resourceSlots), (slotName) => {
    const quantity = _.has(listedQuantities, slotName)
      ? listedQuantities[slotName]
      : isLimitedByDefault
        ? '0'
        : null;
    if (_.isNil(quantity)) return;
    if (_.includes(slotName, 'mem')) {
      let autoUnitResult = convertToBinaryUnit(
        _.toString(quantity),
        'auto',
        2,
        true,
      );
      if (autoUnitResult?.unit === '' || autoUnitResult?.unit === 'k') {
        autoUnitResult = convertToBinaryUnit(
          _.toString(quantity),
          'm',
          3,
          true,
        );
      }
      initialTotalResourceSlots[slotName] = autoUnitResult?.value || '0g';
    } else {
      initialTotalResourceSlots[slotName] = _.toString(quantity);
    }
  });

  // `null` is no limit for every number below.
  const initialValues = {
    name: resourcePolicy?.name ?? '',
    default_for_unspecified:
      resourcePolicy?.defaultForUnspecified || 'UNLIMITED',
    total_resource_slots: initialTotalResourceSlots,
    max_containers_per_session: resourcePolicy?.maxContainersPerSession ?? null,
    max_pending_session_count: resourcePolicy?.maxPendingSessionCount ?? null,
    max_concurrent_sessions: resourcePolicy?.maxConcurrentSessions ?? null,
    max_concurrent_sftp_sessions:
      resourcePolicy?.maxConcurrentSftpSessions ?? null,
    max_tier: resourcePolicy?.maxTier ?? null,
    allow_sudo: sudoToFormValue(resourcePolicy?.allowSudo),
    container_uid_min: resourcePolicy?.containerUidMin ?? null,
    container_uid_max: resourcePolicy?.containerUidMax ?? null,
    max_session_count_per_model_session:
      resourcePolicy?.maxSessionCountPerModelSession ?? null,
    max_customized_image_count: resourcePolicy?.maxCustomizedImageCount ?? null,
    max_concurrent_logins: resourcePolicy?.maxConcurrentLogins ?? null,
    max_network_count: resourcePolicy?.maxNetworkCount ?? null,
  };

  // A slot the form does not show keeps the limit the policy has.
  const toSlotsInput = (formSlots: Record<string, unknown> | undefined) => {
    const edited = _.map(_.keys(resourceSlots), (slotName) => {
      const value = formSlots?.[slotName];
      return {
        slotName,
        // An emptied field is unlimited: `null` is no limit.
        quantity:
          _.isNil(value) || value === ''
            ? null
            : _.includes(slotName, 'mem')
              ? _.toString(
                  convertToBinaryUnit(value as string, '', 0)?.numberFixed,
                )
              : _.toString(value),
      };
    });
    const kept = _.filter(
      resourcePolicy?.totalResourceSlots,
      (entry) => !_.has(resourceSlots, entry.slotName),
    ).map((entry) => ({
      slotName: entry.slotName,
      quantity: entry.quantity ?? null,
    }));
    return [...edited, ...kept];
  };
  const normalizeSlots = (formSlots: Record<string, unknown> | undefined) =>
    _.pickBy(formSlots, (value) => !_.isNil(value) && value !== '');

  const handleOk = () => {
    return formRef?.current
      ?.validateFields()
      .then((values) => {
        const commonInput = {
          defaultForUnspecified: values.default_for_unspecified,
          totalResourceSlots: toSlotsInput(values.total_resource_slots),
          maxContainersPerSession: values.max_containers_per_session ?? null,
          maxPendingSessionCount: values.max_pending_session_count ?? null,
          maxConcurrentSessions: values.max_concurrent_sessions ?? null,
          maxConcurrentSftpSessions:
            values.max_concurrent_sftp_sessions ?? null,
          maxTier: values.max_tier ?? null,
          allowSudo: sudoFromFormValue(values.allow_sudo),
          containerUidMin: values.container_uid_min ?? null,
          containerUidMax: values.container_uid_max ?? null,
          maxSessionCountPerModelSession:
            values.max_session_count_per_model_session ?? null,
          maxCustomizedImageCount: values.max_customized_image_count ?? null,
          maxConcurrentLogins: values.max_concurrent_logins ?? null,
          maxNetworkCount: values.max_network_count ?? null,
        };

        if (!resourcePolicy) {
          const input: CreateResourcePolicyInput = {
            name: values.name,
            ...commonInput,
          };
          commitCreateResourcePolicy({
            variables: { input },
            onCompleted(res, errors) {
              if (!res?.adminCreateResourcePolicy || errors) {
                message.error(
                  errors?.[0]?.message ||
                    t('resourcePolicy.CannotCreateResourcePolicy'),
                );
                onCancel();
              } else {
                message.success(t('resourcePolicy.ResourcePolicyCreated'));
                onOk();
              }
            },
            onError(error) {
              message.error(
                error?.message ||
                  t('resourcePolicy.CannotCreateResourcePolicy'),
              );
            },
          });
        } else {
          // Only the fields the form changed go to the server.
          const changed = buildUpdateInput(
            {
              ...initialValues,
              total_resource_slots: normalizeSlots(initialTotalResourceSlots),
            },
            {
              ...values,
              total_resource_slots: normalizeSlots(values.total_resource_slots),
            },
          );
          // A slot the list does not name follows `defaultForUnspecified`, so
          // a new default changes those slots. Send the list with it, to keep
          // each slot at the value the form showed.
          const isDefaultChanged = _.has(changed, 'default_for_unspecified');
          const input: UpdateResourcePolicyInput = _.pickBy(
            commonInput,
            (__, key) =>
              _.has(changed, UPDATE_INPUT_FORM_KEYS[key]) ||
              (isDefaultChanged && key === 'totalResourceSlots'),
          );
          if (_.isEmpty(input)) {
            onCancel();
            return;
          }
          commitModifyResourcePolicy({
            variables: { id: resourcePolicy.entityId, input },
            onCompleted(res, errors) {
              if (!res?.updateResourcePolicy || errors) {
                message.error(
                  errors?.[0]?.message ||
                    t('resourcePolicy.CannotUpdateResourcePolicy'),
                );
                onCancel();
              } else {
                message.success(t('resourcePolicy.ResourcePolicyUpdated'));
                onOk();
              }
            },
            onError(error) {
              message.error(
                error?.message ||
                  t('resourcePolicy.CannotUpdateResourcePolicy'),
              );
            },
          });
        }
      })
      .catch(() => {});
  };

  const numberField = (
    name: string,
    label: string,
    options: {
      max?: number;
      disableUnlimited?: boolean;
      rules?: React.ComponentProps<typeof FormItemWithUnlimited>['rules'];
      dependencies?: string[];
    } = {},
  ) => (
    <FormItemWithUnlimited
      name={name}
      unlimitedValue={null}
      label={label}
      disableUnlimited={options.disableUnlimited}
      rules={options.rules}
      dependencies={options.dependencies}
    >
      <BAINumberInput
        width="100%"
        aria-label={label}
        min={0}
        max={options.max ?? SIGNED_32BIT_MAX_INT}
      />
    </FormItemWithUnlimited>
  );

  return (
    <BAIModal
      // The widest cell holds a number input plus a unit selector; 800px left
      // it colliding with the next column at the 3-column track width.
      width={960}
      title={
        resourcePolicy === null
          ? t('resourcePolicy.CreateResourcePolicy')
          : t('resourcePolicy.UpdateResourcePolicy')
      }
      okText={resourcePolicy === null ? t('button.Create') : t('button.Save')}
      onOk={handleOk}
      onCancel={() => onCancel()}
      confirmLoading={
        isInFlightCommitCreateResourcePolicy ||
        isInFlightCommitModifyResourcePolicy
      }
      {...baiModalProps}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={initialValues}
        preserve={false}
      >
        <BAIFormItem
          label={t('resourcePolicy.Name')}
          name="name"
          required
          rules={[
            {
              required: true,
              message: t('data.explorer.ValueRequired'),
            },
            {
              max: 256,
            },
          ]}
        >
          <BAITextInput
            aria-label={t('resourcePolicy.Name')}
            disabled={!!resourcePolicy}
          />
        </BAIFormItem>
        <BAIFormItem
          label={
            <BAIFlex gap="xxs" align="center">
              {t('resourcePolicy.DefaultForUnspecified')}
              <Tooltip
                content={
                  <>
                    {t('resourcePolicy.DefaultForUnspecifiedTooltipDesc1')}
                    <br />
                    <br />
                    {t('resourcePolicy.DefaultForUnspecifiedTooltipDesc2')}
                  </>
                }
                placement="end"
              >
                <Icon icon={CircleHelp} color="tertiary" size="sm" />
              </Tooltip>
            </BAIFlex>
          }
          name="default_for_unspecified"
        >
          <BAISelect
            showSearch={false}
            aria-label={t('resourcePolicy.DefaultForUnspecified')}
            options={[
              { label: 'UNLIMITED', value: 'UNLIMITED' },
              { label: 'LIMITED', value: 'LIMITED' },
            ]}
          />
        </BAIFormItem>
        <BAIFormItem label={t('resourcePolicy.ResourcePolicy')}>
          <Card padding={4}>
            <Grid columns={{ minWidth: 240, max: 3 }} columnGap={8} rowGap={6}>
              {_.map(_.keys(resourceSlots), (resourceSlotKey) => (
                <FormItemWithUnlimited
                  key={resourceSlotKey}
                  unlimitedValue={undefined}
                  label={
                    _.get(mergedResourceSlots, resourceSlotKey)?.description ||
                    resourceSlotKey
                  }
                  name={['total_resource_slots', resourceSlotKey]}
                  rules={[
                    {
                      validator(__, value) {
                        if (
                          _.includes(resourceSlotKey, 'mem') &&
                          value &&
                          // @ts-ignore
                          convertToBinaryUnit(value, 'p').number >
                            // @ts-ignore
                            convertToBinaryUnit('300p', 'p').number
                        ) {
                          return Promise.reject(
                            new Error(
                              t('resourcePolicy.MemorySizeExceedsLimit'),
                            ),
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  {_.includes(resourceSlotKey, 'mem') ? (
                    <BAIDynamicUnitInputNumber
                      defaultUnit="g"
                      style={{ width: '100%' }}
                    />
                  ) : (
                    <BAINumberInput
                      width="100%"
                      aria-label={
                        _.get(mergedResourceSlots, resourceSlotKey)
                          ?.description || resourceSlotKey
                      }
                      min={0}
                      max={MAX_CPU_QUOTA}
                      step={_.includes(resourceSlotKey, '.shares') ? 0.1 : 1}
                      units={
                        _.get(mergedResourceSlots, resourceSlotKey)
                          ?.display_unit
                      }
                    />
                  )}
                </FormItemWithUnlimited>
              ))}
            </Grid>
          </Card>
        </BAIFormItem>
        <BAIFormItem label={t('resourcePolicy.Sessions')}>
          <Card padding={4}>
            <Grid columns={{ minWidth: 240, max: 3 }} columnGap={8} rowGap={6}>
              {numberField(
                'max_containers_per_session',
                t('resourcePolicy.ClusterSize'),
              )}
              {numberField(
                'max_pending_session_count',
                t('resourcePolicy.MaxPendingSessionCount'),
              )}
              {numberField(
                'max_concurrent_sessions',
                t('resourcePolicy.Concurrency'),
              )}
              {numberField(
                'max_concurrent_sftp_sessions',
                t('resourcePolicy.MaxConcurrentSFTPSessions'),
              )}
              {numberField('max_tier', t('resourcePolicy.MaxTier'), {
                max: 100,
              })}
              <BAIFormItem
                name="allow_sudo"
                label={t('resourcePolicy.AllowSudo')}
              >
                <BAISelect
                  showSearch={false}
                  aria-label={t('resourcePolicy.AllowSudo')}
                  options={[
                    {
                      label: t('resourcePolicy.Unrestricted'),
                      value: SUDO_UNRESTRICTED,
                    },
                    { label: t('resourcePolicy.Allow'), value: SUDO_ALLOW },
                    { label: t('resourcePolicy.Deny'), value: SUDO_DENY },
                  ]}
                />
              </BAIFormItem>
              {numberField(
                'container_uid_min',
                t('resourcePolicy.ContainerUidMin'),
                { dependencies: ['container_uid_max'] },
              )}
              {numberField(
                'container_uid_max',
                t('resourcePolicy.ContainerUidMax'),
                {
                  dependencies: ['container_uid_min'],
                  rules: [
                    ({ getFieldValue }) => ({
                      validator(__, value) {
                        const min = getFieldValue('container_uid_min');
                        if (!_.isNil(min) && !_.isNil(value) && min > value) {
                          return Promise.reject(
                            new Error(t('resourcePolicy.ContainerUidRange')),
                          );
                        }
                        return Promise.resolve();
                      },
                    }),
                  ],
                },
              )}
            </Grid>
          </Card>
        </BAIFormItem>
        <BAIFormItem label={t('resourcePolicy.PerUserAndProject')}>
          <Card padding={4}>
            <Grid columns={{ minWidth: 240, max: 3 }} columnGap={8} rowGap={6}>
              {numberField(
                'max_concurrent_logins',
                t('resourcePolicy.MaxConcurrentLogins'),
              )}
              {numberField(
                'max_session_count_per_model_session',
                t('resourcePolicy.MaxSessionCountPerModelSession'),
              )}
              {numberField(
                'max_customized_image_count',
                t('resourcePolicy.MaxCustomizedImageCount'),
              )}
              {numberField(
                'max_network_count',
                t('resourcePolicy.MaxNetworkCount'),
              )}
            </Grid>
          </Card>
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default ResourcePolicyV2SettingModal;
