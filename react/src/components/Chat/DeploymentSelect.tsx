/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 DeploymentSelect — ticket-27 Astryx sibling of `DeploymentSelect`
 (cn-oss-removal ticket 27, CONVERSION-BRIEF §2.A). Relay OFFSET pagination
 with scroll-driven `loadNext`, server-side search, `labelInValue`, single
 mode — the same recipe as `BAIUserSelect`, applied to an app-level
 (react/src) wrapper rather than a `backend.ai-ui` fragment.

 FRONTIER RULE: `DeploymentSelect` (antd-shaped `BAISelect`) is NOT touched
 and keeps serving `ChatHeader.tsx` until that call site is moved.

 PILOT-DECISIONs:
  - The antd original welded the select and an info ("go to detail page")
    IconButton into one `Space.Compact`-style bordered control — already
    noted as dissolved to a plain gapped row in the antd file's own
    PILOT-DECISION comment, since `BAISelect` (BUI) isn't a native Astryx
    element. That dissolution carries over unchanged here; the info button
    is a sibling of `BAIComplexSelect` inside the same `BAIFlex` row, not
    nested inside it.
  - The antd original's `onChange` forwarded a second `option` argument
    carrying a `{ name, deploymentId, url }` "deployment" side-channel
    object (built from the option list). No real consumer reads it —
    `ChatHeader.tsx` passes `onChange={(id) => onChangeDeployment?.(id)}`,
    using only the plain id. `BAIComplexSelect`'s `onChange` only ever
    reports the `labelInValue`-shaped selection (P26-3/P26-4: no
    `optionRender`/arbitrary option passthrough), so that side-channel is
    dropped here rather than reconstructed.
  - P26-7 antd's `notFoundContent={<BAISkeleton variant="input".../>}`
    first-load placeholder is dropped — shared "No results" text instead.
*/
import {
  DeploymentSelectQuery,
  type DeploymentSearchScope,
} from '../../__generated__/DeploymentSelectQuery.graphql';
import { DeploymentSelectValueQuery } from '../../__generated__/DeploymentSelectValueQuery.graphql';
import { App } from '../../app-shim';
import { buildPath } from '../../helper/pathBuilder';
import { useSuspendedBackendaiClient, useWebUINavigate } from '../../hooks';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useProjectPath, useRouteScope } from '../../hooks/useRouteScope';
import type { ProjectContextOrNull } from '../../types/projectContext';
import { getCustomEndpointHost } from './ChatModel';
import { chatDeploymentFilter } from './chatDeploymentFilter';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIComplexSelect,
  BAIFlex,
  toGlobalId,
  type BAIComplexSelectOption,
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
  useControllableValue,
  useLazyPaginatedQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { InfoIcon, LinkIcon, PencilIcon } from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

export interface DeploymentSelectProps extends Omit<
  BAIComplexSelectProps,
  | 'options'
  | 'value'
  | 'onChange'
  | 'searchValue'
  | 'onSearch'
  | 'total'
  | 'label'
  | 'isLabelHidden'
  | 'placeholder'
> {
  /** Lists only this project's deployments; `null` applies no project filter. */
  project: ProjectContextOrNull;
  /**
   * When set, lists every deployment in this scope (ADR 0012) instead of the
   * user's own deployments in `project`.
   */
  scope?: DeploymentSearchScope | null;
  /** Plain key, as the antd `DeploymentSelect` exposes. */
  value?: string;
  onChange?: (value: string | undefined) => void;
  fetchKey?: string;
  showDetailPageButton?: boolean;
  /** When set, the trigger shows this custom endpoint instead of a deployment. */
  customEndpointURL?: string;
  /** Fired when the user picks the "custom endpoint" row; `onChange` is not. */
  onSelectCustomEndpoint?: () => void;
}

export type { DeploymentSearchScope };

export const CUSTOM_ENDPOINT_OPTION_VALUE = '__custom_endpoint__';

const deploymentConnection = (result: DeploymentSelectQuery['response']) =>
  result.scopedDeployments ?? result.myDeployments;

const DeploymentSelect: React.FC<DeploymentSelectProps> = ({
  project,
  scope,
  fetchKey,
  showDetailPageButton: showInfoButton,
  isLoading,
  customEndpointURL,
  onSelectCustomEndpoint,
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
  const [controllableOpen, setControllableOpen] = useControllableValue<boolean>(
    selectProps as Record<string, unknown>,
    {
      valuePropName: 'open',
      trigger: 'onOpenChange',
      defaultValuePropName: 'defaultOpen',
    },
  );
  const deferredOpen = useDeferredValue(controllableOpen);
  const [searchStr, setSearchStr] = useState<string>('');
  const deferredSearchStr = useDeferredValue(searchStr);

  const nameFilter = deferredSearchStr
    ? { name: { iContains: deferredSearchStr } }
    : undefined;
  const deploymentFilter = chatDeploymentFilter(
    baiClient,
    scope ? null : project?.id,
    nameFilter,
  );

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

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyPaginatedQuery<
      DeploymentSelectQuery,
      NonNullable<
        NonNullable<
          DeploymentSelectQuery['response']['myDeployments']
        >['edges'][number]
      >['node']
    >(
      graphql`
        query DeploymentSelectQuery(
          $offset: Int!
          $limit: Int!
          $filter: DeploymentFilter
          $scope: DeploymentSearchScope!
          $useScope: Boolean!
          $noScope: Boolean!
        ) {
          myDeployments(offset: $offset, limit: $limit, filter: $filter)
            @skip(if: $useScope) {
            count
            edges {
              node {
                id
                entityId
                metadata {
                  name
                }
              }
            }
          }
          scopedDeployments(
            scope: $scope
            offset: $offset
            limit: $limit
            filter: $filter
          ) @include(if: $useScope) @skipOnClient(if: $noScope) {
            count
            edges {
              node {
                id
                entityId
                metadata {
                  name
                }
              }
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: deploymentFilter,
        // `@skipOnClient` drops the field and `$scope` from the request, so
        // managers without `DeploymentSearchScope` never see the type.
        scope: scope ?? { domain: [] },
        useScope: !!scope,
        noScope: !scope,
      },
      {
        fetchKey,
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
      },
      {
        getTotal: (result) => deploymentConnection(result)?.count,
        getItem: (result) =>
          deploymentConnection(result)?.edges?.map((edge) => edge?.node),
        getId: (node) => node?.entityId,
      },
    );

  const total = deploymentConnection(result)?.count ?? undefined;
  const options: Array<BAIComplexSelectOption> = _.compact(
    _.map(paginationData, (node) => {
      const value = node?.entityId;
      return value && node?.metadata.name
        ? { value, label: node.metadata.name }
        : null;
    }),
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
  const buildProjectPath = useProjectPath();
  const routeScope = useRouteScope();
  const { modal } = App.useApp();

  const targetProjectId = selectedDeployment?.metadata.projectId ?? null;
  const isDifferentProject =
    !!targetProjectId && targetProjectId !== project?.id;

  const { accessibleProjects } = useAccessibleProjects();
  const targetProject = isDifferentProject
    ? accessibleProjects?.find((project) => project?.id === targetProjectId)
    : undefined;

  const goToDeploymentDetailPage = () => {
    if (!controllableValue) return;
    // The admin console and a scoped pick from a project the user cannot enter
    // use the project-agnostic admin detail page.
    if (
      routeScope === 'admin' ||
      (scope && isDifferentProject && !targetProject?.name)
    ) {
      webuiNavigate(buildPath('admin', `deployments/${controllableValue}`));
      return;
    }
    if (!isDifferentProject || !targetProject?.name) {
      webuiNavigate(buildProjectPath(`deployments/${controllableValue}`));
      return;
    }
    modal.confirm({
      title: t('deployment.SwitchProjectConfirmTitle'),
      content: t('deployment.SwitchProjectConfirmContent', {
        projectName: targetProject?.name ?? '',
      }),
      okText: t('button.Confirm'),
      cancelText: t('button.Cancel'),
      onOk: () => {
        webuiNavigate(
          buildPath(
            'project',
            `deployments/${controllableValue}`,
            targetProject?.name,
          ),
        );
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
          isLoading={isLoading || searchStr !== deferredSearchStr}
          isLoadingNext={isLoadingNext}
          total={total}
          options={options}
          value={labeledValue}
          onChange={(next) => {
            const value = _.isArray(next) ? next[0]?.value : next?.value;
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
                    {_.isNumber(total) && total > 0 ? (
                      <Text color="secondary" size="sm">
                        {t('general.TotalItems', { total })}
                      </Text>
                    ) : null}
                  </HStack>
                )
              : undefined
          }
          searchValue={searchStr}
          onSearch={setSearchStr}
          onOpenChange={setControllableOpen}
          endReached={loadNext}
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
