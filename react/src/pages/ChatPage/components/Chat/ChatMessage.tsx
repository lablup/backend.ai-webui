/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ChatMessageContent from '../../../../components/Chat/ChatMessageContent';
import {
  ChatMessageContainer,
  ChatMessagePlacement,
} from './ChatMessageContainer';
import { UIMessage } from '@ai-sdk/react';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { Spinner } from '@lablup/ui-common/Spinner';
import { Text } from '@lablup/ui-common/Text';
import { Thumbnail } from '@lablup/ui-common/Thumbnail';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PaperclipIcon } from 'lucide-react';
import React, { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface FilePart {
  type: 'file';
  url: string;
  mediaType?: string;
  filename?: string;
}

export interface ChatMessageProps {
  message: UIMessage;
  placement?: ChatMessagePlacement;
  extra?: React.ReactNode;
  enableExtraHover?: boolean;
  isStreaming?: boolean;
  avatar?: React.ReactNode;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  extra,
  message,
  placement,
  enableExtraHover,
  isStreaming,
  avatar,
}) => {
  const { token } = useTheme();
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);

  // Extract content and reasoning from parts array
  const content = _.map(
    _.filter(message.parts, (part) => part.type === 'text'),
    (part) => part.text,
  ).join('');

  const reasoningText = _.map(
    _.filter(message.parts, (part) => part.type === 'reasoning'),
    (part) => part.text,
  ).join('');

  // Filter file parts from the message parts array
  const fileParts = _.filter(message.parts, (part) => part.type === 'file');

  const hasContent = !_.isEmpty(_.trim(content));
  const hasReasoning = !_.isEmpty(_.trim(reasoningText));

  return (
    <ChatMessageContainer
      placement={placement}
      avatar={avatar}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {_.map(fileParts, (part: FilePart, index) => {
        if (part.type !== 'file') {
          return null;
        }

        const filename =
          part.filename || part.url?.split('/').pop() || `file-${index}`;

        const hasPayload = !_.isEmpty(part.url);
        // An empty (not missing) url is exactly what `persist()` in
        // ChatHistory.ts writes when the storage quota forced the inlined
        // payload out of the stored history.
        const isDroppedForStorage = part.url === '';

        return hasPayload &&
          part.mediaType?.toLowerCase().startsWith('image/') ? (
          <BAIFlex
            key={`${message?.id}-${index}`}
            style={{
              border: 'none',
              textAlign: 'end',
            }}
            align="end"
          >
            <Thumbnail
              src={part?.url}
              alt={filename}
              style={{
                maxWidth: '50vw',
                maxHeight: '12vh',
                borderRadius: token('--radius-inner'),
              }}
            />
          </BAIFlex>
        ) : (
          // PILOT-DECISION: `@ant-design/x`'s `FileCard` (icon + name +
          // description + download link) has no Astryx card equivalent — the
          // closest primitive is `Token`, which carries the same three
          // affordances (leading icon, file name, `href` to the attachment)
          // in a smaller, list-friendly shape. The redundant `description`
          // (it repeated the file name) is dropped.
          <BAIFlex
            key={`${message?.id}-${index}`}
            direction="column"
            align={placement?.right ? 'end' : 'start'}
            gap="xxs"
          >
            <Token
              label={filename}
              description={isDroppedForStorage ? undefined : filename}
              icon={<PaperclipIcon size="1em" />}
              href={hasPayload ? part?.url : undefined}
            />
            {isDroppedForStorage && (
              <Text type="supporting" color="secondary">
                {t('chatui.AttachmentNotStored')}
              </Text>
            )}
          </BAIFlex>
        );
      })}
      <BAIFlex
        align="stretch"
        direction="column"
        gap="sm"
        className="chat-bubble"
        style={{
          borderRadius: token('--radius-inner'),
          borderColor: token('--color-border'),
          borderWidth: token('--border-width'),
          // The reset zeroes paragraph margins, so the bubble pads itself; an
          // empty bubble (image-only, before the first token) keeps no height.
          padding:
            hasContent || hasReasoning ? 'var(--spacing-3) 1em' : '0 1em',
          backgroundColor: token('--color-background-popover'),
          maxWidth: '100%',
          width: hasReasoning ? '100%' : 'auto',
        }}
      >
        {hasReasoning && (
          <Collapsible
            defaultIsOpen={false}
            trigger={
              !hasContent && isStreaming ? (
                <BAIFlex gap="xs">
                  <Spinner size="sm" />
                  <Text color="secondary">{t('chatui.Thinking')}</Text>
                </BAIFlex>
              ) : (
                <Text color="secondary">{t('chatui.ViewReasoning')}</Text>
              )
            }
          >
            <BAIFlex
              direction="column"
              align="stretch"
              gap="sm"
              className="chat-reasoning"
            >
              <ChatMessageContent isStreaming={isStreaming}>
                {reasoningText}
              </ChatMessageContent>
            </BAIFlex>
          </Collapsible>
        )}
        <ChatMessageContent isStreaming={isStreaming}>
          {content + (isStreaming ? '\n' : '')}
        </ChatMessageContent>
      </BAIFlex>
      <BAIFlex
        style={{
          fontSize: token('--font-size-sm'),
          ...(enableExtraHover
            ? {
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.2s',
                transitionDelay: isHovered ? '0s' : '0.2s',
              }
            : {}),
        }}
      >
        {extra}
      </BAIFlex>
    </ChatMessageContainer>
  );
};

export default memo(ChatMessage);
