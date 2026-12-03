/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIFormItem from '../../../components/BAIFormItem';
import {
  proxiesServingGroups,
  type SFTPProxyMapState,
} from '../../../hooks/useSFTPResourceGroups';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIIconWithTooltip,
  BAISelect,
  BAISkeleton,
  BAIStorageProxySelect,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleAlert, RotateCw } from 'lucide-react';
import React, { type ReactNode, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

/** A group's SFTP storage proxies as the list column and the drawer show them. */
export const SFTPStorageProxyTokens: React.FC<{
  sftpProxyMap: SFTPProxyMapState;
  groupName: string;
}> = ({ sftpProxyMap, groupName }) => {
  'use memo';
  const { t } = useTranslation();

  if (sftpProxyMap.isError) {
    return (
      <BAIIconWithTooltip
        icon={
          <CircleAlert size="1em" style={{ color: 'var(--color-error)' }} />
        }
        content={t('storageProxy.SFTPStorageProxiesLoadFailedTooltip')}
      />
    );
  }
  // Still loading: empty, since "-" would read as "none assigned".
  if (sftpProxyMap.data === undefined) {
    return null;
  }
  const proxies = proxiesServingGroups(sftpProxyMap.data, [groupName]);
  return proxies.length > 0 ? (
    <BAIFlex gap="xxs" wrap="wrap">
      {_.map(proxies, (proxy) => (
        <Token key={proxy} color="blue" label={proxy} />
      ))}
    </BAIFlex>
  ) : (
    '-'
  );
};

/** A disabled, unnamed stand-in, so a save leaves the SFTP proxies alone. */
const SFTPStorageProxyUnavailableField: React.FC<{
  proxies: string[];
  validateStatus: 'error' | 'warning';
  help: ReactNode;
}> = ({ proxies, validateStatus, help }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFormItem
      label={t('storageProxy.SFTPStorageProxies')}
      tooltip={t('storageProxy.SFTPStorageProxiesDescription')}
      validateStatus={validateStatus}
      help={help}
    >
      <BAISelect
        mode="multiple"
        disabled
        aria-label={t('storageProxy.SFTPStorageProxies')}
        value={proxies}
        options={_.map(proxies, (proxy) => ({ label: proxy, value: proxy }))}
      />
    </BAIFormItem>
  );
};

/** The field when the SFTP proxy map failed to load: what is known, and a refresh. */
export const SFTPStorageProxyMapErrorField: React.FC<{
  proxies: string[];
  onRefresh?: () => Promise<unknown>;
}> = ({ proxies, onRefresh }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <SFTPStorageProxyUnavailableField
      proxies={proxies}
      validateStatus="error"
      help={
        <BAIFlex gap="xs" align="center" wrap="wrap">
          {t('storageProxy.SFTPStorageProxiesLoadFailedHelp')}
          {onRefresh ? (
            <BAIButton
              type="link"
              size="small"
              icon={<RotateCw />}
              action={async () => {
                await onRefresh();
              }}
            >
              {t('button.Refresh')}
            </BAIButton>
          ) : null}
        </BAIFlex>
      }
    />
  );
};

/** The modal body when the SFTP proxy map failed, with a retry inside it. */
export const SFTPStorageProxyMapErrorAlert: React.FC<{
  onRefresh?: () => Promise<unknown>;
}> = ({ onRefresh }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIAlert
      type="error"
      title={t('storageProxy.SFTPStorageProxiesLoadFailedAlert')}
      action={
        onRefresh ? (
          <BAIButton
            type="link"
            icon={<RotateCw />}
            action={async () => {
              await onRefresh();
            }}
          >
            {t('button.Refresh')}
          </BAIButton>
        ) : null
      }
    />
  );
};

/** The SFTP proxy select, or a disabled stand-in when its options cannot load. */
export const SFTPStorageProxySelectField: React.FC<{
  name: string;
  initialValue: string[];
  /** A hidden field registered with the select, holding the save baseline. */
  baselineName?: string;
}> = ({ name, initialValue, baselineName }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ErrorBoundary
      fallback={
        <SFTPStorageProxyUnavailableField
          proxies={initialValue}
          validateStatus="warning"
          help={t('storageProxy.FailedToLoadStorageProxyList')}
        />
      }
    >
      {/* Around the Form.Items, not the select, which would break the value binding. */}
      <Suspense
        fallback={
          <BAIFormItem label={t('storageProxy.SFTPStorageProxies')}>
            <BAISkeleton variant="input" />
          </BAIFormItem>
        }
      >
        {baselineName ? (
          <BAIFormItem hidden name={baselineName} initialValue={initialValue} />
        ) : null}
        <BAIFormItem
          label={t('storageProxy.SFTPStorageProxies')}
          name={name}
          initialValue={initialValue}
          tooltip={t('storageProxy.SFTPStorageProxiesDescription')}
        >
          <BAIStorageProxySelect mode="multiple" allowClear />
        </BAIFormItem>
      </Suspense>
    </ErrorBoundary>
  );
};
