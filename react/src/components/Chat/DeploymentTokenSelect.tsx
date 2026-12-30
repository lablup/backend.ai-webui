/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentTokenSelectQuery,
  DeploymentTokenSelectQuery$data,
} from '../../__generated__/DeploymentTokenSelectQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../../helper/const-vars';
import { buildPath } from '../../helper/pathBuilder';
import { useSuspendedBackendaiClient } from '../../hooks';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useProjectPath, useRouteScope } from '../../hooks/useRouteScope';
import WebUILink from '../WebUILink';
import { Code } from '@lablup/ui-common/Code';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIIconWithTooltip,
  filterOutNullAndUndefined,
  toGlobalId,
  useControllableValue,
  BAISelect,
  type BAISelectOption,
  BAITextInput,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Settings } from 'lucide-react';
import { useEffect, useEffectEvent } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface DeploymentTokenSelectProps {
  deploymentId?: string | null;
  /** The page's project; a deployment of another project links to its own. */
  currentProjectId?: string | null;
  value?: string;
  onChange?: (value: string) => void;
  style?: CSSProperties;
  disabled?: boolean;
  loading?: boolean;
}

function getValidTokenOptions(
  deploymentData: DeploymentTokenSelectQuery$data['deployment'],
) {
  if (!deploymentData.ok) return [];

  const now = dayjs();
  const tokens = filterOutNullAndUndefined(
    deploymentData.value?.accessTokens?.edges?.map((edge) => edge?.node),
  );
  return (
    tokens
      .map((item) => ({
        token: item.token ?? '',
        createdAt: item.createdAt,
        issued: dayjs(item.createdAt),
        // A null `expiresAt` means the token never expires (FR-3341).
        expires: item.expiresAt ? dayjs(item.expiresAt) : null,
      }))
      // Hide only tokens that have already expired. Never-expiring tokens
      // (expires === null) are always valid and kept.
      .filter((item) => !item.expires || item.expires.isAfter(now))
  );
}

const DeploymentTokenSelectWithQuery: React.FC<
  DeploymentTokenSelectProps & {
    deploymentId: string;
  }
> = ({ deploymentId, currentProjectId, style, loading, ...props }) => {
  const { t } = useTranslation();
  const [controllableValue, setControllableValue] =
    useControllableValue<string>(props);
  const { deployment } = useLazyLoadQuery<DeploymentTokenSelectQuery>(
    graphql`
      query DeploymentTokenSelectQuery($deploymentId: ID!, $limit: Int!) {
        deployment(id: $deploymentId) @catch {
          metadata {
            projectId
          }
          # Expiry is filtered client-side: DateTimeFilter cannot match a NULL
          # expiresAt, so an after-filter would drop never-expiring tokens.
          accessTokens(
            orderBy: [{ field: CREATED_AT, direction: DESC }]
            limit: $limit
          ) {
            edges {
              node {
                id
                token
                createdAt
                expiresAt
              }
            }
          }
        }
      }
    `,
    {
      // `deployment(id:)` takes the global ID; this component mounts only with a deploymentId.
      deploymentId: toGlobalId('ModelDeployment', deploymentId),
      limit: CATALOG_FETCH_LIMIT,
    },
    // Refetch on mount so a token created through the settings link shows up.
    { fetchPolicy: 'store-and-network' },
  );

  const baiClient = useSuspendedBackendaiClient();
  const routeScope = useRouteScope();
  const buildProjectPath = useProjectPath();
  const { accessibleProjects, personalProject } = useAccessibleProjects();
  // Same detail page as DeploymentSelect's info button: the admin console's
  // (superadmin-only) or the deployment's own project's.
  const feature = `deployments/${deploymentId}`;
  const deploymentProjectId = deployment.ok
    ? deployment.value?.metadata.projectId
    : undefined;
  const targetProject = deploymentProjectId
    ? [...(accessibleProjects ?? []), personalProject].find(
        (p) => p?.id === deploymentProjectId,
      )
    : undefined;
  const tokenSettingsPath =
    baiClient.is_superadmin &&
    (routeScope === 'admin' || (!!deploymentProjectId && !targetProject))
      ? buildPath('admin', feature)
      : targetProject?.name && targetProject.id !== currentProjectId
        ? buildPath('project', feature, targetProject.name)
        : buildProjectPath(feature, {
            scope: routeScope === 'admin' ? 'project' : undefined,
          });

  // Tokens share the eyJhbGci… header, so options show the differing tail.
  const validTokens = getValidTokenOptions(deployment);
  const noExpirationLabel = t('deployment.accessToken.NoExpiration');
  // `label` stays the plain searchable text; the rich row is `optionRender`.
  const selectOptions: BAISelectOption[] = validTokens.map((item) => ({
    value: item.token,
    label: `…${item.token.slice(-6)}`,
  }));

  // Default once to the newest valid token; a cleared selection is not refilled.
  const latestValidToken = _.maxBy(validTokens, 'createdAt')?.token;
  const applyDefaultToken = useEffectEvent(() => {
    if (!controllableValue && latestValidToken) {
      setControllableValue(latestValidToken);
    }
  });
  useEffect(() => {
    applyDefaultToken();
  }, [latestValidToken]);

  return (
    <BAIFlex gap="xs" align="center">
      <BAISelect
        showSearch={false}
        aria-label={t('chatui.SelectToken')}
        placeholder={t('chatui.SelectToken')}
        style={style}
        options={selectOptions}
        optionRender={({ data }) => {
          const item = validTokens.find((v) => v.token === data.value);
          if (!item) return data.label;
          return (
            <BAIFlex gap="xs" align="center" style={{ overflow: 'hidden' }}>
              <Code style={{ flexShrink: 0 }}>…{item.token.slice(-6)}</Code>
              <Text
                color="secondary"
                maxLines={1}
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                {item.expires
                  ? `~ ${item.expires.format('ll')}`
                  : noExpirationLabel}
              </Text>
            </BAIFlex>
          );
        }}
        value={controllableValue || undefined}
        onChange={(v) => setControllableValue(v)}
        disabled={props.disabled}
        loading={loading}
      />
      <WebUILink
        to={`${tokenSettingsPath}#access-tokens`}
        aria-label={t('deployment.AccessTokenSettings')}
        style={{ flexShrink: 0, display: 'inline-flex' }}
      >
        <BAIIconWithTooltip
          content={t('deployment.AccessTokenSettings')}
          focusable={false}
          icon={
            <Settings
              style={{ color: 'var(--color-text-secondary)' }}
              size="1em"
            />
          }
        />
      </WebUILink>
    </BAIFlex>
  );
};

const DeploymentTokenSelect: React.FC<DeploymentTokenSelectProps> = ({
  deploymentId,
  ...props
}) => {
  const { t } = useTranslation();
  const [controllableValue, setControllableValue] =
    useControllableValue<string>(props);

  if (!deploymentId) {
    return (
      <BAITextInput
        aria-label={t('chatui.SelectToken')}
        value={controllableValue ?? ''}
        onChange={(v) => setControllableValue(v)}
        controlStyle={props.style}
        disabled={props.disabled}
      />
    );
  }

  return (
    <DeploymentTokenSelectWithQuery deploymentId={deploymentId} {...props} />
  );
};

export default DeploymentTokenSelect;
