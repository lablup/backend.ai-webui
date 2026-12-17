/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Divider } from '@lablup/ui-common/Divider';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIDoubleToken,
  BAIFlex,
  BAITextHighlighter,
  type BAIImageTagFact,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';

/**
 * Astryx's vertical `Divider` is `height: 100%`, which a centered flex row
 * collapses to 0; these are antd's metrics, shared by every host image row.
 */
export const ImageMetaDivider: React.FC = () => {
  'use memo';
  const { token } = useTheme();
  return (
    <Divider
      orientation="vertical"
      style={{
        alignSelf: 'center',
        height: '0.9em',
        marginInline: token('--spacing-1'),
      }}
    />
  );
};

interface ImageTagTokensProps {
  facts: Array<BAIImageTagFact>;
  highlightKeyword?: string;
}
/** The chip row a host image surface draws from `imageNodeTagFacts`. */
export const ImageTagTokens: React.FC<ImageTagTokensProps> = ({
  facts,
  highlightKeyword,
}) => {
  'use memo';
  return (
    <BAIFlex direction="row" align="center" gap="xxs" wrap="wrap">
      {_.map(facts, (fact, index) => {
        const color = fact.isCustomized ? 'cyan' : 'blue';
        return fact.isDouble ? (
          <BAIDoubleToken
            key={`${fact.key}-${index}`}
            highlightKeyword={highlightKeyword}
            values={[
              { label: fact.keyAlias ?? '', color },
              { label: fact.value ?? '', color },
            ]}
          />
        ) : (
          <Token
            key={`${fact.key}-${index}`}
            color={color}
            label={fact.aliasedTag}
            isLabelHidden={!_.isUndefined(highlightKeyword)}
            endContent={
              !_.isUndefined(highlightKeyword) ? (
                <BAITextHighlighter keyword={highlightKeyword}>
                  {fact.aliasedTag}
                </BAITextHighlighter>
              ) : undefined
            }
          />
        );
      })}
    </BAIFlex>
  );
};
