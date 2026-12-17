/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  BAIFlex,
  BAIListAlert,
  BAIText,
  type BAIListAlertProps,
} from 'backend.ai-ui';
import type { TFunction } from 'i18next';
import React from 'react';
import { useTranslation } from 'react-i18next';

export interface ValidationIssue {
  message: string;
  /** 1-based; absent when the position is unknown. */
  line?: number;
}

// The height `BAIListAlert` scrolls its list at by default: about seven rows.
const ISSUE_LIST_MAX_HEIGHT = 165;

const issueText = (issue: ValidationIssue, t: TFunction) =>
  issue.line === undefined
    ? issue.message
    : t('general.LineNumberMessage', {
        line: issue.line,
        message: issue.message,
      });

interface ValidationIssueListProps {
  issues: ValidationIssue[];
}

/**
 * The issues one per row, with the line number when it is known, for a
 * dialog. A long list scrolls instead of growing the dialog.
 */
export const ValidationIssueList: React.FC<ValidationIssueListProps> = ({
  issues,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="xxs"
      // Focusable, so the keyboard can scroll it.
      tabIndex={0}
      style={{ maxHeight: ISSUE_LIST_MAX_HEIGHT, overflowY: 'auto' }}
    >
      {issues.map((issue, index) => (
        <BAIText key={index}>{issueText(issue, t)}</BAIText>
      ))}
    </BAIFlex>
  );
};

export interface ValidationIssueAlertProps extends Omit<
  BAIListAlertProps,
  'type' | 'items' | 'maxHeight' | 'message' | 'children'
> {
  issues: ValidationIssue[];
}

/**
 * The validation issues of a code editor's text, shown above the editor.
 * A long list scrolls. Renders nothing without issues (ADR 0050, section 3).
 * Not a live region: `useTypingPauseValidation` announces the issues.
 */
const ValidationIssueAlert: React.FC<ValidationIssueAlertProps> = ({
  issues,
  title,
  ...alertProps
}) => {
  'use memo';
  const { t } = useTranslation();
  if (issues.length === 0) return null;
  return (
    <BAIListAlert
      showIcon
      role="none"
      {...alertProps}
      type="error"
      title={title ?? t('general.ValidationIssues')}
      items={issues.map((issue) => ({ content: issueText(issue, t) }))}
      maxHeight={ISSUE_LIST_MAX_HEIGHT}
    />
  );
};

export default ValidationIssueAlert;
