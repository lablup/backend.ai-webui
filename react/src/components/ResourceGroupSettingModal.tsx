/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupSettingModalAssociateDomainMutation } from '../__generated__/ResourceGroupSettingModalAssociateDomainMutation.graphql';
import { ResourceGroupSettingModalCreateMutation } from '../__generated__/ResourceGroupSettingModalCreateMutation.graphql';
import { ResourceGroupSettingModalFragment$key } from '../__generated__/ResourceGroupSettingModalFragment.graphql';
import { ResourceGroupSettingModalUpdateMutation } from '../__generated__/ResourceGroupSettingModalUpdateMutation.graphql';
import { App } from '../app-shim';
import { Form, FormInstance } from '../form-engine';
import { newLineToBrElement } from '../helper';
import { getSessionTypeLabel } from '../helper/sessionTypeLabel';
import { useCurrentDomainValue, useSuspendedBackendaiClient } from '../hooks';
import {
  computeProxyDelta,
  proxiesServingGroups,
  useSFTPProxyResourceGroupsQuery,
  useSFTPResourceGroups,
} from '../hooks/useSFTPResourceGroups';
import BAIFormItem from './BAIFormItem';
import { ScalingGroupOpts } from './ResourceGroupList';
import {
  AstryxFormMultiSelector,
  AstryxFormNumberInput,
  AstryxFormSelector,
  AstryxFormSwitch,
  AstryxFormTextArea,
  AstryxFormTextInput,
} from './astryxFormControls';
import { Grid } from '@astryxdesign/core/Grid';
import {
  BAICard,
  BAIDomainSelect,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  BAIStorageProxySelect,
  omitNullAndUndefinedFields,
  useBAILogger,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useDeferredValue, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

type FormInputType = {
  name: string;
  domain: string;
  description: string;
  allowedSessionTypes: string[];
  wsProxyAddress: string;
  wsProxyAPIToken: string;
  active: boolean;
  public: boolean;
  scheduler: string;
  // validateFields() returns null for a cleared field; INITIAL_FORM_VALUES
  // seeds null when the stored value is absent.
  pendingTimeout: number | null;
  retriesToSkip: number | null;
  // `sftpProxies` is undefined until its Form.Item registers: it sits behind a
  // Suspense boundary while the SFTP map / proxy-options query loads.
  sftpProxies: string[] | undefined;
};

interface ResourceGroupCreateModalProps extends BAIModalProps {
  resourceGroupFrgmt?: ResourceGroupSettingModalFragment$key | null | undefined;
  onRequestClose?: (success: boolean) => void;
}

// The form fields that map into scheduler_opts: on save the form value is set
// at the dotted path, and a cleared field (null) removes it (_.set / _.unset).
const SCHEDULER_OPT_FIELDS = [
  { formKey: 'pendingTimeout', optsKey: 'pending_timeout' },
  { formKey: 'retriesToSkip', optsKey: 'config.num_retries_to_skip' },
] as const;

const ResourceGroupSettingModal: React.FC<ResourceGroupCreateModalProps> = ({
  resourceGroupFrgmt,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const baiClient = useSuspendedBackendaiClient();
  const currentDomain = useCurrentDomainValue();
  const { applyGroupProxyDelta } = useSFTPResourceGroups();
  const formRef = useRef<FormInstance>(null);

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupSettingModalFragment on ScalingGroup {
        name @required(action: NONE)
        description
        is_active
        is_public
        wsproxy_addr
        wsproxy_api_token
        scheduler
        scheduler_opts
      }
    `,
    resourceGroupFrgmt,
  );

  // Superadmin-only SFTP proxy membership for this group, read from etcd without
  // suspending: gate on a deferred `open` so enabling runs in a transition. The
  // field below skeletons until the map resolves, then mounts with its prefill
  // as the Form.Item `initialValue` — the rest of the form renders immediately.
  const deferredOpen = useDeferredValue(modalProps.open);
  const {
    data: proxyResourceGroups,
    isFetching: isSftpMapFetching,
    isError: isSftpMapError,
  } = useSFTPProxyResourceGroupsQuery({
    enabled: baiClient.is_superadmin && !!deferredOpen,
  });
  const currentSftpProxies = proxiesServingGroups(
    proxyResourceGroups,
    resourceGroup?.name ? [resourceGroup.name] : [],
  );
  const isSftpMapLoading =
    proxyResourceGroups === undefined || isSftpMapFetching;

  const [commitUpdateResourceGroup, isInFlightCommitUpdateResourceGroup] =
    useMutation<ResourceGroupSettingModalUpdateMutation>(graphql`
      mutation ResourceGroupSettingModalUpdateMutation(
        $name: String!
        $input: ModifyScalingGroupInput!
      ) {
        modify_scaling_group(name: $name, props: $input) {
          ok
          msg
        }
      }
    `);
  const [commitCreateResourceGroup, isInFlightCommitCreateResourceGroup] =
    useMutation<ResourceGroupSettingModalCreateMutation>(graphql`
      mutation ResourceGroupSettingModalCreateMutation(
        $name: String!
        $input: CreateScalingGroupInput!
      ) {
        create_scaling_group(name: $name, props: $input) {
          ok
          msg
        }
      }
    `);
  const [commitAssociateDomain, isInFlightCommitAssociateDomain] =
    useMutation<ResourceGroupSettingModalAssociateDomainMutation>(graphql`
      mutation ResourceGroupSettingModalAssociateDomainMutation(
        $domain: String!
        $scaling_group: String!
      ) {
        associate_scaling_group_with_domain(
          domain: $domain
          scaling_group: $scaling_group
        ) {
          ok
          msg
        }
      }
    `);

  const schedulerOpts: Partial<ScalingGroupOpts> = useMemo(
    () => JSON.parse(resourceGroup?.scheduler_opts || '{}'),
    [resourceGroup?.scheduler_opts],
  );

  const INITIAL_FORM_VALUES = omitNullAndUndefinedFields({
    name: resourceGroup?.name,
    description: resourceGroup?.description,
    domain: currentDomain,
    scheduler: resourceGroup?.scheduler ?? 'fifo',
    allowedSessionTypes: schedulerOpts?.allowed_session_types ?? [
      'batch',
      'interactive',
    ],
    active: resourceGroup?.is_active ?? true,
    public: resourceGroup?.is_public ?? true,
    pendingTimeout:
      schedulerOpts?.pending_timeout != null
        ? _.toNumber(schedulerOpts?.pending_timeout)
        : null,
    retriesToSkip:
      schedulerOpts?.config?.num_retries_to_skip != null
        ? _.toNumber(schedulerOpts?.config?.num_retries_to_skip)
        : null,
    wsProxyAddress: resourceGroup?.wsproxy_addr,
    wsProxyAPIToken: resourceGroup?.wsproxy_api_token,
  });

  return (
    <BAIModal
      title={
        resourceGroup
          ? t('resourceGroup.ModifyResourceGroup')
          : t('resourceGroup.CreateResourceGroup')
      }
      onCancel={() => {
        onRequestClose?.(false);
      }}
      okText={resourceGroup ? t('button.Save') : t('button.Create')}
      okButtonProps={{
        loading:
          isInFlightCommitCreateResourceGroup ||
          isInFlightCommitAssociateDomain ||
          isInFlightCommitUpdateResourceGroup ||
          // Hold the save while the SFTP map loads, but not once it has failed:
          // a failed map skips only the proxy sync, the rest still saves.
          (baiClient.is_superadmin && isSftpMapLoading && !isSftpMapError),
      }}
      onOk={() => {
        formRef.current
          ?.validateFields()
          .then((values: FormInputType) => {
            // The manager replaces the whole scheduler_opts value, so merge
            // over the stored one: keys the form does not show survive, and a
            // cleared shown field removes its key.
            const mergedSchedulerOpts: Record<string, unknown> = {
              ...schedulerOpts,
              allowed_session_types: values.allowedSessionTypes,
            };
            for (const { formKey, optsKey } of SCHEDULER_OPT_FIELDS) {
              const value = values[formKey];
              if (value == null) {
                _.unset(mergedSchedulerOpts, optsKey);
              } else {
                _.set(mergedSchedulerOpts, optsKey, value);
              }
            }
            const input = {
              driver: 'static',
              scheduler: values.scheduler,
              description: values.description ?? null,
              driver_opts: '{}',
              scheduler_opts: JSON.stringify(mergedSchedulerOpts),
              is_public: values.public,
              is_active: values.active,
              wsproxy_addr: values.wsProxyAddress,
              wsproxy_api_token: values.wsProxyAPIToken,
            };

            // After the group is saved, sync its SFTP proxy membership to the
            // selected proxies (add to newly-selected proxies, remove from
            // deselected ones, preserving other groups on each proxy).
            // Deselection here removes without a separate confirm — unlike the
            // bulk modal — because Update is an explicit, per-group edit.
            // Superadmin-only.
            const applySftpProxies = (groupName: string): Promise<void> => {
              if (!baiClient.is_superadmin) {
                return Promise.resolve();
              }
              // The SFTP Form.Item is replaced by its Suspense fallback while
              // the SFTP map or the proxy-options query is still loading, so an
              // unregistered field reads `undefined` here. Skip the sync: "not
              // loaded" must not mean "deselect all" (a deliberate clear is []).
              if (values.sftpProxies === undefined) {
                return Promise.resolve();
              }
              const { added, removed } = computeProxyDelta(
                currentSftpProxies,
                values.sftpProxies,
              );
              return applyGroupProxyDelta([groupName], added, removed).then(
                (results) => {
                  const failed = results.filter((r) => r.status === 'rejected');
                  if (failed.length > 0) {
                    failed.forEach((r) => {
                      if (r.status === 'rejected') {
                        logger.error(
                          'Failed to update SFTP storage proxies:',
                          r.reason,
                        );
                      }
                    });
                    message.error(
                      t('storageProxy.FailedToUpdateSFTPResourceGroups'),
                    );
                  }
                },
              );
            };

            if (resourceGroup) {
              commitUpdateResourceGroup({
                variables: {
                  name: resourceGroup.name,
                  input: input,
                },
                onCompleted: ({ modify_scaling_group: res }, errors) => {
                  if (errors && errors.length > 0) {
                    const errorMsgList = _.map(
                      errors,
                      (error) => error.message,
                    );
                    for (const error of errorMsgList) {
                      message.error(error);
                    }
                    return;
                  }
                  if (!res?.ok) {
                    message.error(res?.msg);
                    return;
                  }
                  message.success(t('resourceGroup.ResourceGroupModified'));
                  applySftpProxies(resourceGroup.name).finally(() =>
                    onRequestClose?.(true),
                  );
                },
                onError: (err) => {
                  message.error(err.message);
                },
              });
              return;
            }

            commitCreateResourceGroup({
              variables: {
                name: values.name,
                input: input,
              },
              onCompleted: ({ create_scaling_group: res }, errors) => {
                if (errors && errors.length > 0) {
                  const errorMsgList = _.map(errors, (error) => error.message);
                  for (const error of errorMsgList) {
                    message.error(error);
                  }
                  return;
                }

                if (!res?.ok) {
                  message.error(res?.msg);
                  return;
                }

                commitAssociateDomain({
                  variables: {
                    domain: values.domain,
                    scaling_group: values.name,
                  },
                  onCompleted: (
                    { associate_scaling_group_with_domain: res },
                    errors,
                  ) => {
                    if (!res?.ok) {
                      message.error(res?.msg);
                      return;
                    }
                    if (errors && errors.length > 0) {
                      const errorMsgList = _.map(
                        errors,
                        (error) => error.message,
                      );
                      for (const error of errorMsgList) {
                        message.error(error);
                      }
                      return;
                    }

                    message.success(t('resourceGroup.ResourceGroupCreated'));
                    applySftpProxies(values.name).finally(() =>
                      onRequestClose?.(true),
                    );
                  },
                  onError: (err) => {
                    message.error(err.message);
                  },
                });
              },
              onError: (err) => {
                message.error(err.message);
              },
            });
          })
          .catch(() => {});
      }}
      {...modalProps}
    >
      <Suspense fallback={<BAISkeleton rows={6} />}>
        <Form
          ref={formRef}
          initialValues={INITIAL_FORM_VALUES}
          layout="vertical"
        >
          <BAIFormItem
            label={t('resourceGroup.Name')}
            name="name"
            rules={[
              {
                required: true,
                message: t('general.ValueRequired', {
                  name: t('resourceGroup.Name'),
                }),
              },
            ]}
          >
            <AstryxFormTextInput
              label={t('resourceGroup.Name')}
              disabled={!!resourceGroup}
            />
          </BAIFormItem>
          {!resourceGroup ? (
            <BAIFormItem
              label={t('resourceGroup.Domain')}
              name="domain"
              rules={[
                {
                  required: true,
                  message: t('general.ValueRequired', {
                    name: t('resourceGroup.Domain'),
                  }),
                },
              ]}
            >
              <BAIDomainSelect />
            </BAIFormItem>
          ) : null}
          <BAIFormItem
            label={t('resourceGroup.Description')}
            name="description"
          >
            <AstryxFormTextArea label={t('resourceGroup.Description')} />
          </BAIFormItem>
          <BAIFormItem
            label={t('resourceGroup.AllowedSessionTypes')}
            name="allowedSessionTypes"
            rules={[
              {
                required: true,
                message: t('general.ValueRequired', {
                  name: t('resourceGroup.AllowedSessionTypes'),
                }),
              },
            ]}
          >
            <AstryxFormMultiSelector
              label={t('resourceGroup.AllowedSessionTypes')}
              options={_.map(
                ['batch', 'interactive', 'inference', 'system'],
                (value) => ({ label: getSessionTypeLabel(t, value), value }),
              )}
            />
          </BAIFormItem>
          <BAIFormItem
            label={t('resourceGroup.AppProxyAddress')}
            name="wsProxyAddress"
            rules={[{ type: 'url', message: t('error.InvalidUrl') }]}
          >
            <AstryxFormTextInput
              label={t('resourceGroup.AppProxyAddress')}
              placeholder="http://localhost:10200"
            />
          </BAIFormItem>
          <BAIFormItem
            label={t('resourceGroup.AppProxyAPIToken')}
            name="wsProxyAPIToken"
          >
            <AstryxFormTextInput
              label={t('resourceGroup.AppProxyAPIToken')}
              type="password"
              placeholder={t('resourceGroup.EnterAPIToken')}
            />
          </BAIFormItem>
          {baiClient.is_superadmin ? (
            isSftpMapLoading ? (
              <BAIFormItem label={t('storageProxy.SFTPStorageProxies')}>
                <BAISkeleton variant="input" />
              </BAIFormItem>
            ) : (
              // Wrap the Form.Item (not the select — that would break Form's
              // value/onChange binding) in Suspense: BAIStorageProxySelect's
              // proxy-options query suspends. The prefill is registered as the
              // Form.Item `initialValue`, computed from the now-resolved map.
              <Suspense fallback={<BAISkeleton variant="input" />}>
                <BAIFormItem
                  label={t('storageProxy.SFTPStorageProxies')}
                  name="sftpProxies"
                  initialValue={currentSftpProxies}
                  tooltip={t('storageProxy.SFTPStorageProxiesDescription')}
                >
                  <BAIStorageProxySelect mode="multiple" allowClear />
                </BAIFormItem>
              </Suspense>
            )
          ) : null}
          {/* antd Row + Col span={12}×2 → Grid columns={2} (MAPPING §3.9 R2:
              fixed equal-width columns, no breakpoint props involved). */}
          <Grid columns={2}>
            <BAIFormItem
              layout="horizontal"
              label={t('resourceGroup.Active')}
              name="active"
            >
              <AstryxFormSwitch label={t('resourceGroup.Active')} />
            </BAIFormItem>
            <BAIFormItem
              layout="horizontal"
              label={t('resourceGroup.Public')}
              name="public"
              tooltip={t('resourceGroup.PublicDesc')}
            >
              <AstryxFormSwitch label={t('resourceGroup.Public')} />
            </BAIFormItem>
          </Grid>
          <BAIFormItem
            label={t('resourceGroup.Scheduler')}
            name="scheduler"
            rules={[
              {
                required: true,
                message: t('general.ValueRequired', {
                  name: t('resourceGroup.Scheduler'),
                }),
              },
            ]}
          >
            <AstryxFormSelector
              label={t('resourceGroup.Scheduler')}
              options={[
                {
                  label: 'FIFO',
                  value: 'fifo',
                },
                {
                  label: 'LIFO',
                  value: 'lifo',
                },
                {
                  label: 'DRF',
                  value: 'drf',
                },
                {
                  label: 'Fair Share',
                  value: 'fair-share',
                },
              ]}
            />
          </BAIFormItem>
          <BAIFormItem label={t('resourceGroup.SchedulerOptions')}>
            <BAICard>
              <BAIFormItem
                label={
                  <BAIFlex gap="xxs">
                    {t('resourceGroup.PendingTimeout')}
                    <BAIQuestionIconWithTooltip
                      title={newLineToBrElement(
                        t('resourceGroup.PendingTimeoutDesc'),
                      )}
                    />
                  </BAIFlex>
                }
                name="pendingTimeout"
              >
                <AstryxFormNumberInput
                  label={t('resourceGroup.PendingTimeout')}
                  units={t('resourceGroup.TimeoutSeconds')}
                  min={0}
                />
              </BAIFormItem>
              <BAIFormItem
                label={
                  <BAIFlex style={{ whiteSpace: 'pre' }}>
                    {t('resourceGroup.RetriesToSkipDesc')}
                  </BAIFlex>
                }
                name="retriesToSkip"
              >
                <AstryxFormNumberInput
                  label={t('resourceGroup.RetriesToSkipDesc')}
                  units={t('resourceGroup.RetriesToSkip')}
                  min={0}
                />
              </BAIFormItem>
            </BAICard>
          </BAIFormItem>
        </Form>
      </Suspense>
    </BAIModal>
  );
};

export default ResourceGroupSettingModal;
