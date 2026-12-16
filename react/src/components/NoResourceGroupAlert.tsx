/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  useCurrentProjectValue,
  useCurrentResourceGroupValue,
} from '../hooks/useCurrentProject';
import { useIsProjectAgnosticPage } from '../hooks/useIsProjectAgnosticPage';
import { BAIAlert, BAIAlertProps } from 'backend.ai-ui';
import { isEmpty } from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface NoResourceGroupAlertProps extends BAIAlertProps {}

// Separate component so the route gate below can skip mounting it:
// `useCurrentResourceGroupValue` reads an atom that queries `scalingGroup.list`
// / `vfolder.list_hosts` for the ambient project, which must not happen on
// project-agnostic pages.
const NoResourceGroupAlertBody: React.FC<NoResourceGroupAlertProps> = (
  props,
) => {
  'use memo';
  const currentProject = useCurrentProjectValue();
  const currentResourceGroup = useCurrentResourceGroupValue();
  const { t } = useTranslation();

  // With no project selected there is no project to lack a resource group.
  return currentProject.id && isEmpty(currentResourceGroup) ? (
    <BAIAlert
      title={t('resourceGroup.NoScalingGroupAssignedToThisProject')}
      showIcon
      {...props}
    />
  ) : null;
};

const NoResourceGroupAlert: React.FC<NoResourceGroupAlertProps> = (props) => {
  'use memo';
  // FR-3414 (ADR-0001): this alert is project-scoped ("no resource group in
  // THIS PROJECT"), so it must not render on the project-agnostic pages,
  // which operate above project scope. This component is globally mounted in
  // MainLayout (no page parent), so consulting the route here is the
  // sanctioned exception of ADR-0001.
  const isProjectAgnosticPage = useIsProjectAgnosticPage();

  return isProjectAgnosticPage ? null : <NoResourceGroupAlertBody {...props} />;
};

export default NoResourceGroupAlert;
