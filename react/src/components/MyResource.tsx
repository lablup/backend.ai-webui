/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { MyResourceQuery } from '../__generated__/MyResourceQuery.graphql';
import {
  useCurrentProjectValue,
  useCurrentResourceGroup,
} from '../hooks/useCurrentProject';
import ResourceUsageStatistics from './DashboardPanels/memberCards/ResourceUsageStatistics';
import {
  offeredSlotsOf,
  shownSlotsOf,
  toUsageRows,
} from './DashboardPanels/memberCards/memberCardData';
import { readPrimary } from './DashboardPanels/panelPermission';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemTitle,
  BAIFlex,
  BAIFlexProps,
  BAIIconWithTooltip,
  ResourceStatistics,
  BAIFetchKeyButton,
  BAISkeleton,
  useFetchKey,
  useIsInBAIBoardItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleHelp } from 'lucide-react';
import { ReactNode, Suspense, useTransition } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Trans, useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface MyResourceProps extends BAIFlexProps {
  fetchKey?: string;
  refetching?: boolean;
  /** Hides the card's own refresh button, for hosts that refresh it themselves. */
  hideRefreshButton?: boolean;
  extra?: ReactNode;
}

const MyResource: React.FC<MyResourceProps> = ({
  fetchKey,
  refetching,
  hideRefreshButton,
  extra,
  ...props
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const isInBoard = useIsInBAIBoardItem();
  const currentProject = useCurrentProjectValue();
  const currentResourceGroup = useCurrentResourceGroup();

  const [internalFetchKey, updateInternalFetchKey] = useFetchKey();
  const [isPending, startTransition] = useTransition();

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      style={{
        // On a board the board pads the item.
        ...(isInBoard
          ? {}
          : {
              paddingBlock: token('--spacing-4'),
              paddingInline: token('--spacing-8'),
              flex: 1,
              // A narrow cell leaves no height to center in; the title still keeps its distance.
              rowGap: token('--spacing-4'),
            }),
        ...props.style,
      }}
      {..._.omit(props, ['style'])}
    >
      <BAIBoardItemTitle
        title={
          <BAIFlex gap="xs" wrap="wrap" align="center">
            <Heading level={5}>{t('webui.menu.MyResources')}</Heading>
            <BAIIconWithTooltip
              icon={<CircleHelp size="1em" />}
              content={<Trans i18nKey="webui.menu.MyResourcesDescription" />}
            />
            {currentResourceGroup ? (
              <Heading level={5}>{currentResourceGroup.name}</Heading>
            ) : null}
          </BAIFlex>
        }
        extra={
          <BAIFlex gap={'xs'}>
            <BAIFetchKeyButton
              hidden={hideRefreshButton}
              size="small"
              loading={isPending || refetching}
              value=""
              onChange={() => {
                startTransition(() => {
                  updateInternalFetchKey();
                });
              }}
              variant="link"
              color="default"
            />
            {extra}
          </BAIFlex>
        }
      />
      {/* Off a board the card is taller than its numbers; they sit in its middle. */}
      <BAIFlex
        direction="column"
        align="stretch"
        justify="center"
        style={{ flex: 1 }}
      >
        {/* A transport failure escapes @catch; keep the title and let refresh retry. */}
        <ErrorBoundary
          resetKeys={[
            fetchKey,
            internalFetchKey,
            currentProject.id,
            currentResourceGroup?.id,
          ]}
          fallbackRender={() => (
            <ResourceStatistics
              resourceData={NO_RESOURCE_DATA}
              displayType="used"
              progressMode="normal"
            />
          )}
        >
          <Suspense fallback={<BAISkeleton />}>
            {currentProject.id && currentResourceGroup ? (
              <MyTotalResourceStatistics
                projectId={currentProject.id}
                resourceGroupId={currentResourceGroup.id}
                fetchKey={`${fetchKey}${internalFetchKey}`}
              />
            ) : (
              <ResourceStatistics
                resourceData={NO_RESOURCE_DATA}
                displayType="used"
                progressMode="normal"
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </BAIFlex>
    </BAIFlex>
  );
};

const NO_RESOURCE_DATA = { cpu: null, memory: null, accelerators: [] };

/**
 * The viewer's used-vs-limit per slot in one resource group of a project; the
 * session page card and the dashboard card both render it. Without
 * `resourceGroupId` it reads the app's current resource group.
 */
export const MyTotalResourceStatistics: React.FC<{
  projectId: string;
  resourceGroupId?: string;
  fetchKey: string;
  /** A line under a slot's statistic, keyed by its resource type. */
  notesOf?: (resourceType: string) => React.ReactNode;
}> = ({ projectId, resourceGroupId, fetchKey, notesOf }) => {
  'use memo';
  const currentResourceGroup = useCurrentResourceGroup();
  const groupId = resourceGroupId ?? currentResourceGroup?.id;
  const data = useLazyLoadQuery<MyResourceQuery>(
    graphql`
      query MyResourceQuery(
        $projectId: UUID!
        $resourceGroupId: UUID!
        $skip: Boolean!
      ) {
        effectiveResourceLimits(
          input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
        ) @skip(if: $skip) @catch(to: RESULT) {
          assignable {
            slotName
            quantity
          }
          breakdown {
            user {
              used {
                slotName
                quantity
              }
            }
            resourceGroup {
              capacity {
                slotName
                quantity
              }
            }
          }
        }
      }
    `,
    { projectId, resourceGroupId: groupId ?? '', skip: !groupId },
    { fetchPolicy: 'network-only', fetchKey },
  );
  const limits = readPrimary(data.effectiveResourceLimits);
  const used = limits?.breakdown.user.used ?? [];
  // Cpu and mem stay when the capacity is unknown; a slot in use is always shown.
  const slots = shownSlotsOf(
    offeredSlotsOf(limits?.breakdown.resourceGroup?.capacity),
    used,
  );

  return (
    <ResourceUsageStatistics
      notesOf={notesOf}
      rows={
        limits
          ? // The server's remaining quantity over every scope; a null quantity is unlimited.
            toUsageRows(used, [limits.assignable], { slots })
          : []
      }
    />
  );
};

export default MyResource;
