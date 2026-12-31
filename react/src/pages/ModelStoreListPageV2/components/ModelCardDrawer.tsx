/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ModelCardDrawerFragment$key } from '../../../__generated__/ModelCardDrawerFragment.graphql';
import { ModelCardDrawerQuery } from '../../../__generated__/ModelCardDrawerQuery.graphql';
import { useFolderExplorerOpener } from '../../../components/FolderExplorerOpener';
import VFolderNodeIdenticonV2 from '../../../components/VFolderNodeIdenticonV2';
import { useBackendAIImageMetaData } from '../../../hooks';
import ModelBrandIcon from './ModelBrandIcon';
import ModelCardDeployModal from './ModelCardDeployModal';
import { Button } from '@lablup/ui-common/Button';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Heading, Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIMetadataListItem,
  BAICard,
  BAIDrawer,
  BAIEntityLabelTargetCell,
  BAISkeleton,
  BAIFlex,
  BAILink,
  BAIMetadataList,
  BAIResourceNumberWithIcon,
  BAIUnmountAfterClose,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Landmark, File } from 'lucide-react';
import Markdown from 'markdown-to-jsx';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// Standalone props: callers pass only these, none of the drawer's own.
interface ModelCardDrawerProps {
  modelCardId: string | undefined;
  open?: boolean;
  onClose?: () => void;
  /** When set, the Deploy button is disabled and shows this as its reason. */
  deployDisabledReason?: string;
}

const ModelCardDrawer: React.FC<ModelCardDrawerProps> = ({
  modelCardId,
  open,
  onClose,
  deployDisabledReason,
}) => {
  const { t } = useTranslation();
  const [imageMetaData] = useBackendAIImageMetaData();
  const { generateFolderPath } = useFolderExplorerOpener();
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const isLabelable = useIsLabelableEntityType('model_card');

  // Defer `open` so the lazy query only fires once the drawer has actually
  // committed to opening. `loading={deferredOpen !== open}` then lets the
  // drawer show its built-in skeleton during the transition instead of an
  // inner Suspense fallback (FR-2869 review).
  const deferredOpen = useDeferredValue(open);

  const drawerData = useLazyLoadQuery<ModelCardDrawerQuery>(
    graphql`
      query ModelCardDrawerQuery($id: UUID!) {
        modelCardV2(id: $id) {
          ...ModelCardDrawerFragment
        }
      }
    `,
    { id: modelCardId ?? '' },
    {
      // Skip the network round-trip until the drawer has actually committed
      // to opening and a model-card UUID is known. The empty-string fallback
      // for `id` is never sent in that case because `store-only` short-
      // circuits the fetch.
      fetchPolicy:
        deferredOpen && open && modelCardId
          ? 'store-and-network'
          : 'store-only',
    },
  );

  const modelCardDrawerFrgmt: ModelCardDrawerFragment$key | null =
    drawerData.modelCardV2 ?? null;

  const modelCard = useFragment(
    graphql`
      fragment ModelCardDrawerFragment on ModelCardV2 {
        id
        entityId
        name
        metadata {
          title
          author
          description
          task
          category
          architecture
          framework
          label
          license
          modelVersion
        }
        minResource {
          resourceType
          quantity
        }
        readme
        createdAt
        updatedAt
        vfolder {
          id
          entityId
          metadata {
            name
          }
          ...VFolderNodeIdenticonV2Fragment
        }
        ...ModelCardDeployModalFragment
      }
    `,
    modelCardDrawerFrgmt,
  );

  const heading = modelCard?.metadata?.title || modelCard?.name || '';
  const isLoadingCard = deferredOpen !== open;

  return (
    <>
      <BAIDrawer
        open={!!open}
        side="end"
        size={800}
        label={heading || t('modelStore.ModelDetails')}
        onClose={() => {
          setDeployModalOpen(false);
          onClose?.();
        }}
        title={
          <HStack gap={2} align="center" wrap="nowrap">
            <ModelBrandIcon modelName={modelCard?.name ?? ''} />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {heading}
            </span>
          </HStack>
        }
        extra={
          <Button
            variant="primary"
            label={t('modelStore.Deploy')}
            isDisabled={!modelCard?.id || !!deployDisabledReason}
            tooltip={deployDisabledReason}
            // `clickAction` (not `onClick`) so the state update that mounts
            // `<ModelCardDeployModal>` (which suspends while its Relay
            // query loads) runs inside a transition — the drawer stays
            // interactive instead of falling into Suspense fallback.
            clickAction={async () => {
              setDeployModalOpen(true);
            }}
          />
        }
      >
        <VStack gap={4} align="stretch">
          {isLoadingCard ? (
            <BAISkeleton rows={6} />
          ) : (
            modelCard && (
              <BAIFlex direction="column" align="stretch" gap="sm">
                {modelCard.metadata?.description && (
                  <Text as="p" style={{ marginBottom: 0 }} color="secondary">
                    {modelCard.metadata.description}
                  </Text>
                )}

                <BAIFlex direction="row" wrap="wrap" gap="xs">
                  {modelCard.metadata?.task && (
                    <Token label={modelCard.metadata.task} />
                  )}
                  {modelCard.metadata?.category && (
                    <Token label={modelCard.metadata.category} />
                  )}
                  {modelCard.metadata?.label &&
                    _.map(modelCard.metadata.label, (label) => (
                      <Token key={label} label={label} />
                    ))}
                  {modelCard.metadata?.license && (
                    <Token
                      icon={<Landmark size="1em" />}
                      label={modelCard.metadata.license}
                    />
                  )}
                </BAIFlex>

                {/* antd `Descriptions bordered column={1} size="small"` ->
                    `MetadataList` (MAPPING.md §4, DIRECT). `bordered`/
                    `size="small"` have no destination — dropped. */}
                <BAICard>
                  <BAIMetadataList columns="single">
                    {modelCard.metadata?.author && (
                      <BAIMetadataListItem label={t('modelStore.Author')}>
                        {modelCard.metadata.author}
                      </BAIMetadataListItem>
                    )}
                    {modelCard.metadata?.architecture && (
                      <BAIMetadataListItem label={t('modelStore.Architecture')}>
                        {modelCard.metadata.architecture}
                      </BAIMetadataListItem>
                    )}
                    <BAIMetadataListItem label={t('modelStore.Framework')}>
                      <BAIFlex direction="row" gap="xs">
                        {_.map(
                          _.filter(
                            modelCard.metadata?.framework,
                            (v) => !_.isEmpty(v),
                          ),
                          (framework, index) => {
                            const targetImageKey = framework?.replace(
                              /\s*\d+\s*$/,
                              '',
                            );
                            const imageInfo = _.find(
                              imageMetaData?.imageInfo,
                              (info) => info?.name === targetImageKey,
                            );
                            const uniqueKey = `${framework}-${index}`;
                            return imageInfo?.icon ? (
                              <BAIFlex gap="xxs" key={uniqueKey}>
                                <img
                                  style={{ width: '1em', height: '1em' }}
                                  src={'resources/icons/' + imageInfo?.icon}
                                  alt={framework || ''}
                                />
                                {framework}
                              </BAIFlex>
                            ) : (
                              <Text key={uniqueKey}>{framework}</Text>
                            );
                          },
                        )}
                      </BAIFlex>
                    </BAIMetadataListItem>
                    {modelCard.metadata?.modelVersion && (
                      <BAIMetadataListItem label={t('modelStore.Version')}>
                        {modelCard.metadata.modelVersion}
                      </BAIMetadataListItem>
                    )}
                    {modelCard.createdAt && (
                      <BAIMetadataListItem label={t('modelStore.Created')}>
                        {dayjs(modelCard.createdAt).format('lll')}
                      </BAIMetadataListItem>
                    )}
                    <BAIMetadataListItem label={t('modelStore.LastModified')}>
                      {modelCard.updatedAt
                        ? dayjs(modelCard.updatedAt).format('lll')
                        : '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem label={t('modelStore.ModelFolder')}>
                      {modelCard.vfolder?.id ? (
                        <ErrorBoundary
                          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                          fallback={null}
                        >
                          <Suspense
                            fallback={
                              <BAISkeleton variant="input" size="small" />
                            }
                          >
                            <BAILink
                              type="hover"
                              to={generateFolderPath(
                                modelCard.vfolder.entityId,
                              )}
                            >
                              <BAIFlex gap="xs" align="center">
                                <VFolderNodeIdenticonV2
                                  vfolderNodeIdenticonFrgmt={modelCard.vfolder}
                                />
                                {modelCard.vfolder.metadata?.name}
                              </BAIFlex>
                            </BAILink>
                          </Suspense>
                        </ErrorBoundary>
                      ) : (
                        '-'
                      )}
                    </BAIMetadataListItem>
                    {modelCard.minResource &&
                      modelCard.minResource.length > 0 && (
                        <BAIMetadataListItem
                          label={t('modelStore.MinResource')}
                        >
                          <BAIFlex gap="sm" wrap="wrap">
                            {_.map(modelCard.minResource, (entry) => (
                              <BAIResourceNumberWithIcon
                                key={entry.resourceType}
                                type={entry.resourceType}
                                value={entry.quantity}
                              />
                            ))}
                          </BAIFlex>
                        </BAIMetadataListItem>
                      )}
                    {isLabelable && (
                      <BAIMetadataListItem label={t('entityLabel.Labels')}>
                        <Suspense
                          fallback={
                            <BAISkeleton variant="input" size="small" />
                          }
                        >
                          <BAIEntityLabelTargetCell
                            entityType="model_card"
                            entityId={modelCard.entityId}
                            name={modelCard.name ?? undefined}
                          />
                        </Suspense>
                      </BAIMetadataListItem>
                    )}
                  </BAIMetadataList>
                </BAICard>

                {modelCard.readme && (
                  <BAICard padding={4} style={{ width: '100%' }}>
                    <VStack gap={4} align="stretch">
                      <HStack gap={2} align="center">
                        <File size="1em" />
                        <Heading level={5}>README.md</Heading>
                      </HStack>
                      <Markdown options={{ disableParsingRawHTML: true }}>
                        {modelCard.readme}
                      </Markdown>
                    </VStack>
                  </BAICard>
                )}
              </BAIFlex>
            )
          )}
        </VStack>
      </BAIDrawer>
      {/* Local Suspense around the lazily-mounted modal so its initial
          Relay/`useProjectResourceGroups` suspend doesn't bubble up to the
          drawer-level Suspense fallback. The mount is triggered from a
          `Button.clickAction` (transition), but `BAIUnmountAfterClose` defers
          the mount via `useLayoutEffect` — that state update is no longer
          inside the transition, so we still need an explicit Suspense
          boundary here. */}
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ModelCardDeployModal
            open={deployModalOpen}
            onClose={() => setDeployModalOpen(false)}
            modelCardFrgmt={modelCard}
            onDeployed={(_deploymentId) => {
              setDeployModalOpen(false);
              onClose?.();
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default ModelCardDrawer;
