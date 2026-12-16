/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 The chat deployment picker without a list query: `MyDeploymentSelect` and
 `ScopedDeploymentSelect` fetch the deployments and render this. The info
 button sits beside the select in a gapped row, not welded into it.
*/
import { DeploymentSelectValueQuery } from '../../__generated__/DeploymentSelectValueQuery.graphql';
import { App } from '../../app-shim';
import { buildPath } from '../../helper/pathBuilder';
import { useSuspendedBackendaiClient, useWebUINavigate } from '../../hooks';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useProjectPath, useRouteScope } from '../../hooks/useRouteScope';
import type { ProjectContextOrNull } from '../../types/projectContext';
import { getCustomEndpointHost } from './ChatModel';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIComplexSelect,
  BAIFlex,
  toGlobalId,
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
  useControllableValue,
} from 'backend.ai-ui';
import { isArray, isNumber } from 'lodash-es';
import { InfoIcon, LinkIcon, PencilIcon } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

export interface DeploymentSelectProps extends Omit<
  BAIComplexSelectProps,
  'value' | 'onChange' | 'label' | 'isLabelHidden' | 'placeholder'
> {
  /** The page's project; the info button confirms before leaving it. */
  project: ProjectContextOrNull;
  /** Plain key, as the antd `DeploymentSelect` exposes. */
  value?: string;
  onChange?: (value: string | undefined) => void;
  showDetailPageButton?: boolean;
  /** When set, the trigger shows this custom endpoint instead of a deployment. */
  customEndpointURL?: string;
  /** Fired when the user picks the "custom endpoint" row; `onChange` is not. */
  onSelectCustomEndpoint?: () => void;
}

/** Props of the selects that fetch the list and render `DeploymentSelect`. */
export type DeploymentListSelectProps = Omit<
  DeploymentSelectProps,
  | 'options'
  | 'total'
  | 'searchValue'
  | 'onSearch'
  | 'endReached'
  | 'isLoadingNext'
> & { fetchKey?: string };

export const CUSTOM_ENDPOINT_OPTION_VALUE = '__custom_endpoint__';

const DeploymentSelect: React.FC<DeploymentSelectProps> = ({
  project,
  showDetailPageButton: showInfoButton,
  customEndpointURL,
  onSelectCustomEndpoint,
  total,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();

  const [controllableValue, setControllableValue] = useControllableValue<
    string | undefined
  >(selectProps as Record<string, unknown>, {
    valuePropName: 'value',
    trigger: 'onChange',
  });

  const { deployment: selectedDeployment } =
    useLazyLoadQuery<DeploymentSelectValueQuery>(
      graphql`
        query DeploymentSelectValueQuery($deploymentId: ID!) {
          deployment(id: $deploymentId) {
            id
            metadata {
              name
              projectId
            }
          }
        }
      `,
      {
        deploymentId: controllableValue
          ? toGlobalId('ModelDeployment', controllableValue)
          : '',
      },
      {
        fetchPolicy: controllableValue ? 'store-or-network' : 'store-only',
      },
    );

  const labeledValue: BAIComplexSelectValue = customEndpointURL
    ? ({
        label: getCustomEndpointHost(customEndpointURL) ?? customEndpointURL,
        value: CUSTOM_ENDPOINT_OPTION_VALUE,
      } satisfies BAILabeledValue)
    : controllableValue
      ? ({
          label: selectedDeployment?.metadata.name ?? controllableValue,
          value: controllableValue,
        } satisfies BAILabeledValue)
      : null;

  const webuiNavigate = useWebUINavigate();
  const routeScope = useRouteScope();
  const buildProjectPath = useProjectPath();
  const { accessibleProjects, personalProject } = useAccessibleProjects();
  const { modal } = App.useApp();

  // The admin console's detail route is superadmin-only: a superadmin opens it
  // there, or for a deployment outside their projects; everyone else opens the
  // deployment's own project page.
  const goToDeploymentDetailPage = () => {
    if (!controllableValue) return;
    const feature = `deployments/${controllableValue}`;
    const deploymentProjectId = selectedDeployment?.metadata.projectId;
    const targetProject = deploymentProjectId
      ? [...(accessibleProjects ?? []), personalProject].find(
          (p) => p?.id === deploymentProjectId,
        )
      : undefined;
    if (
      baiClient.is_superadmin &&
      (routeScope === 'admin' || (!!deploymentProjectId && !targetProject))
    ) {
      webuiNavigate(buildPath('admin', feature));
      return;
    }
    if (!targetProject?.name || targetProject.id === project?.id) {
      webuiNavigate(
        buildProjectPath(feature, {
          scope: routeScope === 'admin' ? 'project' : undefined,
        }),
      );
      return;
    }
    const projectName = targetProject.name;
    modal.confirm({
      title: t('deployment.SwitchProjectConfirmTitle'),
      content: t('deployment.SwitchProjectConfirmContent', { projectName }),
      okText: t('button.Confirm'),
      cancelText: t('button.Cancel'),
      onOk: () => {
        webuiNavigate(buildPath('project', feature, projectName));
      },
    });
  };

  return (
    <BAIFlex direction="row" gap="xs">
      <BAIFlex direction="row" gap="xxs" style={{ flex: 1 }}>
        <BAIComplexSelect
          label={t('chatui.Deployment')}
          isLabelHidden
          placeholder={t('chatui.SelectEndpoint')}
          {...selectProps}
          total={total}
          value={labeledValue}
          onChange={(next) => {
            const value = isArray(next) ? next[0]?.value : next?.value;
            setControllableValue(value, undefined);
          }}
          footer={
            onSelectCustomEndpoint
              ? (close) => (
                  <HStack
                    gap={1}
                    vAlign="center"
                    hAlign="between"
                    className="bai-complex-select__foot bai-complex-select__foot--divided"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<LinkIcon size="1em" />}
                      label={t('chatui.customEndpoint.ConnectCustomEndpoint')}
                      onClick={() => {
                        close();
                        onSelectCustomEndpoint();
                      }}
                    />
                    {isNumber(total) && total > 0 ? (
                      <Text color="secondary" size="sm">
                        {t('general.TotalItems', { total })}
                      </Text>
                    ) : null}
                  </HStack>
                )
              : undefined
          }
        />
        {showInfoButton && customEndpointURL ? (
          <Tooltip content={t('chatui.customEndpoint.Edit')}>
            <IconButton
              icon={<PencilIcon />}
              label={t('chatui.customEndpoint.Edit')}
              onClick={onSelectCustomEndpoint}
            />
          </Tooltip>
        ) : showInfoButton ? (
          <Tooltip content={t('deployment.GoToDetailPage')}>
            <IconButton
              icon={<InfoIcon />}
              label={t('deployment.GoToDetailPage')}
              isDisabled={!controllableValue}
              onClick={goToDeploymentDetailPage}
            />
          </Tooltip>
        ) : null}
      </BAIFlex>
    </BAIFlex>
  );
};

export default DeploymentSelect;
