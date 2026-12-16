import { BAISessionTypeTokenV2Fragment$key } from '../../__generated__/BAISessionTypeTokenV2Fragment.graphql';
import { tokenColorForStatus } from '../../helper';
import { getSessionTypeLabel } from '../../helper/sessionTypeLabel';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { Token } from '@lablup/ui-common/Token';
import { isEmpty, toUpper } from 'lodash-es';
import React from 'react';
import { useFragment, graphql } from 'react-relay';

export interface BAISessionTypeTokenV2Props {
  /** v2 `SessionV2MetadataInfo` fragment. */
  metadataFrgmt: BAISessionTypeTokenV2Fragment$key | null;
}

/**
 * v2 counterpart of `BAISessionTypeToken`. Consumes the `SessionV2MetadataInfo`
 * fragment directly instead of receiving the session type via a prop.
 */
const BAISessionTypeTokenV2: React.FC<BAISessionTypeTokenV2Props> = ({
  metadataFrgmt,
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const metadata = useFragment(
    graphql`
      fragment BAISessionTypeTokenV2Fragment on SessionV2MetadataInfo {
        sessionType
      }
    `,
    metadataFrgmt ?? null,
  );

  const type = metadata?.sessionType;

  if (isEmpty(type)) {
    return <>-</>;
  }

  const upperType = toUpper(type || '');
  return (
    <Token
      color={tokenColorForStatus('sessionType', upperType)}
      label={getSessionTypeLabel(t, upperType)}
    />
  );
};

export default BAISessionTypeTokenV2;
