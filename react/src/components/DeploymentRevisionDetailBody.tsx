/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  REVISION_DETAIL_GROUPS,
  type RevisionDetailGroup,
  type RevisionDetailItem,
} from './DeploymentRevisionDetail';
// Wrapping rules for long values, and the spin of the Applying badge.
import './DeploymentRevisionDetail.css';
import { Badge } from '@lablup/ui-common/Badge';
import { Grid } from '@lablup/ui-common/Grid';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAICard,
  BAIFlex,
  BAIId,
  BAIMetadataList,
  BAIMetadataListItem,
  BAIQuestionIconWithTooltip,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { LoaderCircle } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  // Astryx Badge shrinks with an ellipsis by default; in the header the ID gives way instead.
  statusBadge: { flexShrink: 0 },
});

interface DeploymentRevisionDetailBodyProps {
  revisionNumber?: number | null;
  revisionId?: string | null;
  createdAt?: string | null;
  status: 'current' | 'deploying' | 'none';
  /** Whether the revision has no preset, which the header explains. */
  isSetDirectly: boolean;
  settingsSource: React.ReactNode;
  /** The settings the revision has a value for. */
  items: ReadonlyArray<RevisionDetailItem>;
}

const DeploymentRevisionDetailBody: React.FC<
  DeploymentRevisionDetailBodyProps
> = ({
  revisionNumber,
  revisionId,
  createdAt,
  status,
  isSetDirectly,
  settingsSource,
  items,
}) => {
  const { t } = useTranslation();

  const groupTitles: Record<RevisionDetailGroup, string> = {
    modelAndRuntime: t('deployment.step.ModelAndRuntime'),
    environmentAndResources: t(
      'deployment.revisionSettings.EnvironmentAndResources',
    ),
    healthCheckAndAdvanced: t(
      'deployment.revisionSettings.HealthCheckAndAdvanced',
    ),
  };
  const groups = REVISION_DETAIL_GROUPS.map((group) => ({
    group,
    compactItems: items.filter((item) => item.group === group && !item.isWide),
    wideItems: items.filter((item) => item.group === group && item.isWide),
  })).filter(
    ({ compactItems, wideItems }) =>
      compactItems.length > 0 || wideItems.length > 0,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex direction="column" align="start" gap="xxs">
        <BAIFlex gap="xs" align="center" wrap="wrap">
          {revisionNumber != null && (
            <Heading level={4}>{`#${revisionNumber}`}</Heading>
          )}
          {status === 'current' ? (
            <Badge
              variant="success"
              label={t('deployment.Current')}
              xstyle={styles.statusBadge}
            />
          ) : status === 'deploying' ? (
            <Badge
              variant="warning"
              icon={
                <LoaderCircle
                  className="deployment-revision-detail-spin"
                  size="1em"
                />
              }
              label={t('deployment.Applying')}
              xstyle={styles.statusBadge}
            />
          ) : null}
          {revisionId && (
            <BAIId uuid={revisionId} style={{ maxWidth: '100%' }} />
          )}
        </BAIFlex>
        <BAIFlex gap="md" align="center" wrap="wrap">
          <BAIFlex gap="xxs" align="center">
            <Text color="secondary">{settingsSource}</Text>
            {isSetDirectly && (
              <BAIQuestionIconWithTooltip
                title={t('deployment.revisionSettings.SettingsSourceTooltip')}
              />
            )}
          </BAIFlex>
          {createdAt && (
            <Text color="secondary">
              {`${t('general.CreatedAt')}: ${dayjs(createdAt).format('lll')}`}
            </Text>
          )}
        </BAIFlex>
      </BAIFlex>
      {groups.map(({ group, compactItems, wideItems }) => (
        <BAICard
          key={group}
          role="group"
          aria-label={groupTitles[group]}
          size="small"
          title={groupTitles[group]}
        >
          <BAIFlex direction="column" align="stretch" gap="md">
            {compactItems.length > 0 && (
              // The card's own width picks one or two columns (ADR 0020).
              <Grid columns={{ minWidth: 240, max: 2 }} gap={4}>
                {compactItems.map((item) => (
                  <BAIMetadataList
                    key={item.key}
                    className="deployment-revision-detail-metadata"
                    label={{ position: 'top' }}
                  >
                    <BAIMetadataListItem label={item.label}>
                      {item.children}
                    </BAIMetadataListItem>
                  </BAIMetadataList>
                ))}
              </Grid>
            )}
            {wideItems.map((item) => (
              <BAIMetadataList
                key={item.key}
                className="deployment-revision-detail-metadata"
                label={{ position: 'top' }}
              >
                <BAIMetadataListItem label={item.label}>
                  {item.children}
                </BAIMetadataListItem>
              </BAIMetadataList>
            ))}
          </BAIFlex>
        </BAICard>
      ))}
    </BAIFlex>
  );
};

export default DeploymentRevisionDetailBody;
