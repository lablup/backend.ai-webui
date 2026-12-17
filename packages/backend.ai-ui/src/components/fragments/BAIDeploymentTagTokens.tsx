import { BAIDeploymentTagTokens_deployment$key } from '../../__generated__/BAIDeploymentTagTokens_deployment.graphql';
import BAIFlex from '../BAIFlex';
import { Token } from '@lablup/ui-common/Token';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

export interface BAIDeploymentTagTokensProps {
  deploymentFrgmt: BAIDeploymentTagTokens_deployment$key | null | undefined;
  /**
   * Called when a token is activated. When provided, tokens render as
   * interactive buttons; when omitted, they are plain labels.
   */
  onTagClick?: (tag: string) => void;
  /**
   * When true, the click stops bubbling so the surrounding row click handler
   * does not also fire (used inside table row contexts).
   */
  stopRowClick?: boolean;
  /** Rendered when there are no tags to display. */
  fallback?: React.ReactNode;
}

/**
 * Render a deployment's tags as tokens. Tag entries are split on
 * commas so legacy comma-joined values render as individual tokens.
 */
const BAIDeploymentTagTokens: React.FC<BAIDeploymentTagTokensProps> = ({
  deploymentFrgmt,
  onTagClick,
  stopRowClick = false,
  fallback = null,
}) => {
  'use memo';

  const deployment = useFragment(
    graphql`
      fragment BAIDeploymentTagTokens_deployment on Deployment {
        tags
      }
    `,
    deploymentFrgmt ?? null,
  );

  const tags = (deployment?.tags ?? []).flatMap((tag) =>
    tag
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
  );

  if (tags.length === 0) return <>{fallback}</>;

  return (
    <BAIFlex wrap="wrap" gap="xxs">
      {tags.map((tag) => (
        <Token
          key={tag}
          label={tag}
          onClick={
            onTagClick
              ? (e) => {
                  if (stopRowClick) e.stopPropagation();
                  onTagClick(tag);
                }
              : undefined
          }
        />
      ))}
    </BAIFlex>
  );
};

export default BAIDeploymentTagTokens;
