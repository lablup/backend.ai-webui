/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '../../../hooks';
import QuotaScopeTable, { type QuotaScopeType } from './QuotaScopeTable';
import {
  BAISkeleton,
  BAIAdminProjectSelect,
  BAIFlex,
  BAIScopedUserSelect,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
} from 'backend.ai-ui';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

const StorageHostSettingsPanel: React.FC = () => {
  'use memo';
  const { id: currentDomainId } = useCurrentDomain();
  const domainScope = { domainIds: [currentDomainId] };
  const { t } = useTranslation();

  const [currentSettingType, setCurrentSettingType] =
    useState<QuotaScopeType>('user');
  // Keep separate states per scope type so switching between User / Project
  // preserves whatever the user previously picked on the other side.
  const [userId, setUserId] = useState<string | undefined>();
  const [projectId, setProjectId] = useState<string | undefined>();

  const scopeId = currentSettingType === 'project' ? projectId : userId;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex direction="row" align="center" wrap="wrap" gap="md">
        <BAISegmentedControl
          value={currentSettingType}
          onChange={(value) => setCurrentSettingType(value as QuotaScopeType)}
        >
          <BAISegmentedControlItem
            value="user"
            label={t('storageHost.ForUser')}
          />
          <BAISegmentedControlItem
            value="project"
            label={t('storageHost.ForProject')}
          />
        </BAISegmentedControl>
        {currentSettingType === 'project' ? (
          <BAIAdminProjectSelect
            // The adjacent radio group already prints "For Project", so the
            // field's accessible name reuses it and stays visually hidden.
            label={t('storageHost.ForProject')}
            isLabelHidden
            value={projectId}
            onChange={(value) => setProjectId(value as string | undefined)}
            width={240}
          />
        ) : (
          <Suspense
            fallback={<BAISelect disabled loading style={{ width: 240 }} />}
          >
            <BAIScopedUserSelect
              scope={domainScope}
              label={t('storageHost.ForUser')}
              isLabelHidden
              valuePropName="id"
              value={userId}
              onChange={(value) => setUserId(value as string | undefined)}
              width={240}
            />
          </Suspense>
        )}
      </BAIFlex>

      <Suspense fallback={<BAISkeleton />}>
        <QuotaScopeTable scopeType={currentSettingType} scopeId={scopeId} />
      </Suspense>
    </BAIFlex>
  );
};

export default StorageHostSettingsPanel;
