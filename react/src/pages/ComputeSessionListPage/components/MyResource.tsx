/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { MyTotalResourceStatistics } from '../../../components/DashboardPanels/memberCards/MyTotalResourceStatistics';
import {
  useCurrentProjectValue,
  useCurrentResourceGroup,
} from '../../../hooks/useCurrentProject';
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

export default MyResource;
