import { BAISessionClusterModeV2Fragment$key } from '../../__generated__/BAISessionClusterModeV2Fragment.graphql';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { isNil, startsWith } from 'lodash-es';
import React from 'react';
import { useFragment, graphql } from 'react-relay';

export interface BAISessionClusterModeV2Props {
  /** v2 `SessionV2MetadataInfo` fragment. */
  metadataFrgmt: BAISessionClusterModeV2Fragment$key | null;
  showSize?: boolean;
  mode?: 'text' | 'tag';
}

/**
 * v2 counterpart of `BAISessionClusterMode`. Consumes the
 * `SessionV2MetadataInfo` fragment directly instead of receiving the cluster
 * mode/size via props. The v2 `ClusterMode` enum (`SINGLE_NODE`/`MULTI_NODE`)
 * is matched by prefix, mirroring the v1 component.
 */
const BAISessionClusterModeV2: React.FC<BAISessionClusterModeV2Props> = ({
  metadataFrgmt,
  showSize = true,
  mode = 'text',
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const metadata = useFragment(
    graphql`
      fragment BAISessionClusterModeV2Fragment on SessionV2MetadataInfo {
        clusterMode
        clusterSize
      }
    `,
    metadataFrgmt ?? null,
  );

  const clusterMode = metadata?.clusterMode;
  const clusterSize = metadata?.clusterSize;
  const canShowSize = showSize && !isNil(clusterSize);

  const modeTitle = startsWith(clusterMode?.toUpperCase() || '', 'SINGLE')
    ? t('comp:BAISessionClusterMode.SingleNodeShort')
    : startsWith(clusterMode?.toUpperCase() || '', 'MULTI')
      ? t('comp:BAISessionClusterMode.MultiNodeShort')
      : '-';

  return mode === 'text' ? (
    <Text>
      {modeTitle}
      {canShowSize && (
        <>
          &nbsp;
          <Text color="secondary">({clusterSize})</Text>
        </>
      )}
    </Text>
  ) : (
    <Token label={canShowSize ? `${modeTitle} × ${clusterSize}` : modeTitle} />
  );
};

export default BAISessionClusterModeV2;
