import { BAISessionClusterModeFragment$key } from '../../__generated__/BAISessionClusterModeFragment.graphql';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { isNil, startsWith } from 'lodash-es';
import React from 'react';
import { useFragment, graphql } from 'react-relay';

export interface BAISessionClusterModeProps {
  /** v1 `ComputeSessionNode` fragment. Omit when passing values directly. */
  sessionFrgmt?: BAISessionClusterModeFragment$key | null;
  /**
   * Cluster mode value (e.g. from the v2 `SessionV2` API). Takes precedence
   * over `sessionFrgmt` when provided.
   */
  clusterMode?: string | null;
  /** Cluster size value. Takes precedence over `sessionFrgmt` when provided. */
  clusterSize?: number | null;
  showSize?: boolean;
  mode?: 'text' | 'tag';
}

const BAISessionClusterMode: React.FC<BAISessionClusterModeProps> = ({
  sessionFrgmt,
  clusterMode,
  clusterSize,
  showSize = true,
  mode = 'text',
}) => {
  const { t } = useBAIi18n();
  const session = useFragment(
    graphql`
      fragment BAISessionClusterModeFragment on ComputeSessionNode {
        cluster_mode
        cluster_size
      }
    `,
    sessionFrgmt ?? null,
  );

  const resolvedClusterMode = clusterMode ?? session?.cluster_mode;
  const resolvedClusterSize = clusterSize ?? session?.cluster_size;
  const canShowSize = showSize && !isNil(resolvedClusterSize);

  const modeTitle = startsWith(
    resolvedClusterMode?.toUpperCase() || '',
    'SINGLE',
  )
    ? t('comp:BAISessionClusterMode.SingleNodeShort')
    : startsWith(resolvedClusterMode?.toUpperCase() || '', 'MULTI')
      ? t('comp:BAISessionClusterMode.MultiNodeShort')
      : '-';
  return mode === 'text' ? (
    <Text>
      {modeTitle}
      {canShowSize && (
        <>
          &nbsp;
          <Text color="secondary">({resolvedClusterSize})</Text>
        </>
      )}
    </Text>
  ) : (
    <Token
      label={canShowSize ? `${modeTitle} × ${resolvedClusterSize}` : modeTitle}
    />
  );
};

export default BAISessionClusterMode;
