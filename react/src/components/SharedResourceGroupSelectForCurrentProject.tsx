/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  useCurrentProjectValue,
  useCurrentResourceGroup,
  useSetCurrentResourceGroup,
  useResourceGroupsForCurrentProject,
} from '../hooks/useCurrentProject';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIFlex, BAIScopedResourceGroupSelect } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';

interface SharedResourceGroupSelectForCurrentProjectProps {
  /** The card's own query is still loading for the picked group. */
  isLoading?: boolean;
  onChangeInTransition?: (resourceGroup: string) => void;
}

/** The current project's resource group, kept as the app's current one, picked like a dashboard card header's picker. */
const SharedResourceGroupSelectForCurrentProject: React.FC<
  SharedResourceGroupSelectForCurrentProjectProps
> = ({ isLoading, onChangeInTransition }) => {
  'use memo';
  const { t } = useTranslation();
  const currentProject = useCurrentProjectValue();
  const currentResourceGroup = useCurrentResourceGroup();
  const setCurrentResourceGroup = useSetCurrentResourceGroup();
  const { nonSftpResourceGroups } = useResourceGroupsForCurrentProject();
  const [isPending, startTransition] = useTransition();
  const [optimisticValue, setOptimisticValue] = useState(
    currentResourceGroup?.id,
  );

  const scope = { projectIds: _.compact([currentProject.id]) };

  return (
    // Wrapped like the dashboard's header controls, so the picker keeps to its content width.
    <BAIFlex align="center" gap="xxs">
      {/* To the right, so it never covers the select's own tooltips above. */}
      <Tooltip
        content={t('general.ResourceGroup')}
        placement="end"
        hasHoverIndication={false}
      >
        <BAIScopedResourceGroupSelect
          size="sm"
          variant="ghost"
          label={t('general.ResourceGroup')}
          isLabelHidden
          scope={scope}
          isLoading={isPending || isLoading}
          value={isPending ? optimisticValue : currentResourceGroup?.id}
          onChange={(value) => {
            if (typeof value !== 'string') return;
            const name = _.find(nonSftpResourceGroups, { id: value })?.name;
            if (!name) return;
            setOptimisticValue(value);
            startTransition(() => {
              setCurrentResourceGroup(name);
              onChangeInTransition?.(name);
            });
          }}
        />
      </Tooltip>
    </BAIFlex>
  );
};

export default SharedResourceGroupSelectForCurrentProject;
