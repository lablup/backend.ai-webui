/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../app-shim';
import { Form } from '../../../form-engine';
import {
  proxiesServingGroups,
  type SFTPProxyMapState,
  useSFTPResourceGroups,
} from '../../../hooks/useSFTPResourceGroups';
import {
  SFTPStorageProxyMapErrorField,
  SFTPStorageProxySelectField,
} from './SFTPStorageProxyFields';
import { Code } from '@lablup/ui-common/Code';
import {
  BAIFlex,
  BAIListAlert,
  BAIModal,
  BAIModalProps,
  useBAILogger,
} from 'backend.ai-ui';
import { difference, map } from 'lodash-es';
import React, { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

interface UpdateResourceGroupsModalProps extends BAIModalProps {
  /** Resource group names pre-selected on the caller's list. */
  resourceGroupNames: string[];
  /** The list's read of the SFTP proxy map; never fetched here. */
  sftpProxyMap: SFTPProxyMapState;
  onRequestClose: (success: boolean) => void;
}

const UpdateResourceGroupsModal: React.FC<UpdateResourceGroupsModalProps> = ({
  resourceGroupNames,
  sftpProxyMap,
  onRequestClose,
  open,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const [form] = Form.useForm();
  const { applyGroupProxyDelta } = useSFTPResourceGroups();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Frozen once usable: the prefill and the submit delta read the same map, so
  // a refetch while the modal is open cannot turn into a removal.
  const isMapUsable = sftpProxyMap.data !== undefined && !sftpProxyMap.isError;
  const [frozenMap, setFrozenMap] = useState(
    isMapUsable ? sftpProxyMap.data : undefined,
  );
  if (frozenMap === undefined && isMapUsable) {
    setFrozenMap(sftpProxyMap.data);
  }

  // Proxies currently serving any of the selected groups: the field prefill and
  // the baseline for the submit delta.
  const currentProxies = proxiesServingGroups(
    frozenMap ?? sftpProxyMap.data,
    resourceGroupNames,
  );

  const applyDelta = async (added: string[], removed: string[]) => {
    setIsSubmitting(true);
    const results = await applyGroupProxyDelta(
      resourceGroupNames,
      added,
      removed,
    );
    setIsSubmitting(false);

    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length > 0) {
      failed.forEach((r) => {
        if (r.status === 'rejected') {
          logger.error('Failed to update SFTP resource groups:', r.reason);
        }
      });
      if (failed.length === results.length) {
        message.error(t('storageProxy.FailedToUpdateSFTPResourceGroups'));
        return;
      }
    }
    message.success(t('storageProxy.SFTPResourceGroupsUpdated'));
    onRequestClose(true);
  };

  const handleOk = () => {
    return form
      .validateFields()
      .then((values) => {
        const target: string[] | undefined = values.proxies;
        // Unregistered (the proxy options failed to load) must not mean
        // "deselect all".
        if (frozenMap === undefined || target === undefined) {
          message.warning(t('storageProxy.SFTPStorageProxiesNotSaved'));
          return;
        }
        // `currentProxies` is a union over the groups, so a proxy serving one
        // selected group would skip the rest: additions come from the per-proxy
        // map. Proxies deselected here drop every selected group.
        const added = target.filter(
          (proxy) =>
            difference(resourceGroupNames, frozenMap[proxy] ?? []).length > 0,
        );
        const removed = difference(currentProxies, target);

        if (added.length === 0 && removed.length === 0) {
          onRequestClose(true);
          return;
        }
        // Deselecting a proxy removes the selected groups from it, a
        // destructive change, so confirm first; pure additions apply directly.
        if (removed.length > 0) {
          modal.confirm({
            title: t('storageProxy.ConfirmRemoveSFTPProxiesTitle'),
            content: (
              <Trans
                i18nKey="storageProxy.ConfirmRemoveSFTPProxiesContent"
                values={{ proxies: removed.join(', ') }}
                components={{ code: <Code>{''}</Code> }}
              />
            ),
            okText: t('button.Remove'),
            okButtonProps: { danger: true },
            cancelText: t('button.Cancel'),
            onOk: () => applyDelta(added, removed),
          });
          return;
        }
        return applyDelta(added, removed);
      })
      .catch((error) => {
        setIsSubmitting(false);
        logger.error('SFTP resource group form validation failed:', error);
      });
  };

  return (
    <BAIModal
      open={open}
      title={t('resourceGroup.UpdateResourceGroups')}
      onOk={handleOk}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isSubmitting}
      loading={frozenMap === undefined && !sftpProxyMap.isError}
      okButtonProps={{ disabled: frozenMap === undefined }}
      {...baiModalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIListAlert
          type="info"
          showIcon
          ghostInfoBg={false}
          title={t('storageProxy.FollowingResourceGroupsWillBeConfigured')}
          items={map(resourceGroupNames, (name) => ({
            key: name,
            content: name,
          }))}
        />
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          requiredMark="optional"
        >
          {frozenMap !== undefined ? (
            <SFTPStorageProxySelectField
              name="proxies"
              initialValue={currentProxies}
            />
          ) : (
            <SFTPStorageProxyMapErrorField
              proxies={currentProxies}
              onRefresh={sftpProxyMap.refetch}
            />
          )}
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default UpdateResourceGroupsModal;
