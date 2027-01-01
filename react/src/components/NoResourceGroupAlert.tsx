/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NoResourceGroupAlertQuery } from '../__generated__/NoResourceGroupAlertQuery.graphql';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import { useIsProjectAgnosticPage } from '../hooks/useIsProjectAgnosticPage';
import { BAIAlert, BAIAlertProps } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface NoResourceGroupAlertProps extends BAIAlertProps {}

// Separate component so the route gate below can skip mounting it: the ambient
// project must not be queried on project-agnostic pages.
const NoResourceGroupAlertBody: React.FC<NoResourceGroupAlertProps> = (
  props,
) => {
  'use memo';
  const currentProject = useCurrentProjectValue();
  const { t } = useTranslation();
  const { project } = useLazyLoadQuery<NoResourceGroupAlertQuery>(
    graphql`
      query NoResourceGroupAlertQuery($projectId: UUID!, $skip: Boolean!) {
        project(id: $projectId) @skip(if: $skip) @catch(to: NULL) {
          usableResourceGroups(limit: 1) {
            items {
              id
            }
          }
        }
      }
    `,
    { projectId: currentProject.id ?? '', skip: !currentProject.id },
    { fetchPolicy: 'store-and-network' },
  );

  // An unread project says nothing about its resource groups.
  return project && project.usableResourceGroups.items.length === 0 ? (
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
