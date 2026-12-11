/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIAlert, BAIFlex, BAIText, type BAIAlertProps } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

export interface ValidationIssue {
  message: string;
  /** 1-based; absent when the position is unknown. */
  line?: number;
}

interface ValidationIssueListProps {
  issues: ValidationIssue[];
}

/** The issues one per row, with the line number when it is known. */
export const ValidationIssueList: React.FC<ValidationIssueListProps> = ({
  issues,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      {issues.map((issue, index) => (
        <BAIText key={index}>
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

export interface ValidationIssueAlertProps extends Omit<
  BAIAlertProps,
  'type' | 'description' | 'message' | 'children'
> {
  issues: ValidationIssue[];
}

/**
 * The validation issues of a code editor's text, shown above the editor.
 * Renders nothing without issues (ADR 0050, section 3).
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
    <BAIAlert
      showIcon
      {...alertProps}
      type="error"
      title={title ?? t('general.ValidationIssues')}
      description={<ValidationIssueList issues={issues} />}
    />
  );
};

export default ValidationIssueAlert;
