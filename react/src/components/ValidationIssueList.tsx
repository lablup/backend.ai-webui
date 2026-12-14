/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIFlex, BAIText, type BAIFlexProps } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

export interface ValidationIssue {
  message: string;
  /** 1-based; absent when the position is unknown. */
  line?: number;
}

// About seven rows.
const ISSUE_LIST_MAX_HEIGHT = 165;

export interface ValidationIssueListProps extends Omit<
  BAIFlexProps,
  'children' | 'direction' | 'align' | 'gap'
> {
  issues: ValidationIssue[];
}

/**
 * The validation issues of a code editor's text, one per row with the line
 * number when it is known: what a Form rule rejects with, so they show under
 * the editor (ADR 0050, section 3). A long list scrolls in place.
 */
const ValidationIssueList: React.FC<ValidationIssueListProps> = ({
  issues,
  style,
  ...flexProps
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFlex
      // Focusable, so the keyboard can scroll it.
      tabIndex={0}
      {...flexProps}
      direction="column"
      align="stretch"
      gap="xxs"
      style={{ maxHeight: ISSUE_LIST_MAX_HEIGHT, overflowY: 'auto', ...style }}
    >
      {issues.map((issue, index) => (
        <BAIText key={index} inheritColor>
          {issue.line === undefined
            ? issue.message
            : t('general.LineNumberMessage', {
                line: issue.line,
                message: issue.message,
              })}
        </BAIText>
      ))}
    </BAIFlex>
  );
};

export default ValidationIssueList;
