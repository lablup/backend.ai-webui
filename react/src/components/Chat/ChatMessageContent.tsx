/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import './ChatMessageContent.css';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { dockerfile } from '@lablup/ui-common/CodeBlock/languages/dockerfile';
import { graphql } from '@lablup/ui-common/CodeBlock/languages/graphql';
import { java } from '@lablup/ui-common/CodeBlock/languages/java';
import { lua } from '@lablup/ui-common/CodeBlock/languages/lua';
import { powershell } from '@lablup/ui-common/CodeBlock/languages/powershell';
import { ruby } from '@lablup/ui-common/CodeBlock/languages/ruby';
import { toml } from '@lablup/ui-common/CodeBlock/languages/toml';
import { Link } from '@lablup/ui-common/Link';
import { useTheme } from '@lablup/ui-common/theme';
// `rehype-katex` does not import the CSS file, so we need to import it manually.
import 'katex/dist/katex.min.css';
import { marked } from 'marked';
import React, { memo } from 'react';
import Markdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

function parseMarkdownIntoBlocks(markdown: string): string[] {
  const tokens = marked.lexer(markdown);
  return tokens.map((token) => token.raw);
}

const LANGUAGE_VALUES = [
  dockerfile,
  graphql,
  java,
  lua,
  powershell,
  ruby,
  toml,
];

const ChatMessageContentBlock = memo<{ block?: string; isStreaming?: boolean }>(
  ({ block, isStreaming }) => {
    'use memo';
    const { token } = useTheme();
    const renderPre = (props: React.HTMLProps<HTMLPreElement>) => {
      return <pre {...props} style={{ overflow: 'auto', marginTop: 0 }} />;
    };

    const renderCode = (props: any) => {
      const { children, className, node, ref: _ref, ...rest } = props;
      const match = /language-(\w+)/.exec(className || '');
      const content = String(children ?? '').replace(/\n$/, '');
      const language = match?.[1].toLowerCase();

      const isOneLine =
        node.position?.start?.line === node.position?.end?.line || false;

      return language ? (
        <CodeBlock
          code={content}
          language={
            LANGUAGE_VALUES.find((value) =>
              value.identifiers.includes(language),
            ) ?? language
          }
          hasCopyButton={!isStreaming}
          width="100%"
        />
      ) : (
        <code
          {...rest}
          style={{
            whiteSpace: 'pre-wrap',
            ...(isOneLine
              ? {
                  backgroundColor: token('--color-bg-container-disabled'),
                  border: `1px solid ${token('--color-border-emphasized')}`,
                  padding: '2px 6px',
                  borderRadius: token('--radius-none'),
                  fontSize: '0.875em',
                }
              : {}),
          }}
          className={className}
        >
          {/* @ts-ignore */}
          {children}
        </code>
      );
    };

    const renderParagraph = ({ node: _node, ...props }: any) => {
      return (
        <p
          {...props}
          style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
        />
      );
    };

    const renderBlockquote = (props: any) => {
      return <blockquote {...props} className="chat-markdown-blockquote" />;
    };

    const renderHr = (props: any) => {
      return <hr {...props} className="chat-markdown-hr" />;
    };

    const renderUl = (props: any) => {
      return <ul {...props} className="chat-markdown-ul" />;
    };

    const renderOl = (props: any) => {
      return <ol {...props} className="chat-markdown-ol" />;
    };

    const renderLi = (props: any) => {
      return <li {...props} />;
    };

    const renderTable = (props: any) => {
      return (
        <div
          style={{
            overflow: 'auto',
            border: `1px solid ${token('--color-border')}`,
            borderRadius: token('--radius-none'),
          }}
        >
          <table
            {...props}
            className="chat-markdown-table"
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: token('--font-size-sm'),
              lineHeight: 1.5714285714285714,
              backgroundColor: token('--color-background-surface'),
            }}
          />
        </div>
      );
    };

    const renderTableRow = (props: any) => {
      return (
        <tr
          {...props}
          style={{
            borderBottom: `${token('--border-width')} solid ${token('--color-border')}`,
            transition: `background-color ${token('--duration-slow')}`,
          }}
        />
      );
    };

    const renderTableHeader = (props: any) => {
      return (
        <th
          {...props}
          style={{
            padding: `${token('--spacing-2')} ${token('--spacing-3')}`,
            textAlign: 'left',
            fontWeight: token('--font-weight-semibold'),
            fontSize: token('--font-size-sm'),
            backgroundColor: token('--color-fill-tertiary'),
            borderBottom: `${token('--border-width')} solid ${token('--color-border-emphasized')}`,
            borderRight: `${token('--border-width')} solid ${token('--color-border')}`,
            color: token('--color-text-secondary'),
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        />
      );
    };

    const renderTableCell = (props: any) => {
      return (
        <td
          {...props}
          style={{
            padding: `${token('--spacing-2')} ${token('--spacing-3')}`,
            borderRight: `${token('--border-width')} solid ${token('--color-border')}`,
            color: 'inherit',
            fontSize: token('--font-size-sm'),
            verticalAlign: 'top',
          }}
        />
      );
    };

    return (
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: renderParagraph,
          code: renderCode,
          pre: renderPre,
          blockquote: renderBlockquote,
          hr: renderHr,
          ul: renderUl,
          ol: renderOl,
          li: renderLi,
          table: renderTable,
          tr: renderTableRow,
          th: renderTableHeader,
          td: renderTableCell,
          // A model's link opens beside the app, so the conversation stays.
          a: ({ href, children }) => (
            <Link href={href} isExternalLink>
              {children}
            </Link>
          ),
        }}
      >
        {block}
      </Markdown>
    );
  },
);

ChatMessageContentBlock.displayName = 'ChatMessageContentBlock';

const ChatMessageContent: React.FC<{
  children?: string;
  isStreaming?: boolean;
}> = ({ children, isStreaming }) => {
  'use memo';
  const blocks = parseMarkdownIntoBlocks(children ?? '');

  return blocks.map((block, index) => (
    <ChatMessageContentBlock
      block={block}
      key={`block_${index}`}
      isStreaming={isStreaming}
    />
  ));
};

ChatMessageContent.displayName = 'ChatMessageContent';

export default memo(ChatMessageContent);
