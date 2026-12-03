/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useHighlight } from '../../hooks/useHighlight';
import SanitizedHtml from '../SanitizedHtml';
import { HTMLAttributes, Suspense, memo } from 'react';

export interface SyntaxHighlighterProps extends HTMLAttributes<HTMLDivElement> {
  children: string;
  language: string;
}

export const SyntaxHighlighter = memo<SyntaxHighlighterProps>(
  ({ children, language, ...props }) => {
    const { data, isLoading } = useHighlight(children, language);

    return (
      <>
        {isLoading || !data ? (
          <pre>
            <code style={{ whiteSpace: 'pre-wrap' }}>{children}</code>
          </pre>
        ) : (
          <Suspense fallback={<div dir="ltr" {...props} />}>
            <SanitizedHtml html={data} dir="ltr" {...props} />
          </Suspense>
        )}
      </>
    );
  },
);

SyntaxHighlighter.displayName = 'SyntaxHighlighter';
