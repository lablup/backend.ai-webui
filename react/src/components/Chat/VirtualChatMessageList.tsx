/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AssistantChatMessage } from './AssistantChatMesssage';
import ScrollBottomHandlerButton from './ScrollBottomHandlerButton';
import { UserChatMessage } from './UserChatMesssage';
import { UIMessage } from '@ai-sdk/react';
import { BAIFlex } from 'backend.ai-ui';
import React, { useCallback, useRef, useState } from 'react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';

interface VirtualizedListProps {
  messages: Array<UIMessage>;
  isStreaming?: boolean;
}

const ChatMessageRenders = {
  user: UserChatMessage,
  assistant: AssistantChatMessage,
  system: AssistantChatMessage,
  data: AssistantChatMessage,
};

const VirtualChatMessageList: React.FC<VirtualizedListProps> = ({
  messages,
  isStreaming,
}) => {
  'use memo';
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const [atBottom, setAtBottom] = useState(true);

  // overscan should be 1.5 times the height of the window
  const overscan = typeof window !== 'undefined' ? window.innerHeight * 1.5 : 0;

  const itemContent = useCallback(
    (index: number, message: UIMessage) => {
      const RenderChatMessage = ChatMessageRenders[message.role];

      return (
        <RenderChatMessage
          key={message.id}
          message={message}
          // Only the last message can be the one streaming.
          isStreaming={(isStreaming ?? false) && index === messages.length - 1}
          placement={{
            top: index === 0,
            bottom: index === messages.length - 1,
          }}
        />
      );
    },
    [isStreaming, messages.length],
  );

  return (
    <BAIFlex
      data-testid="chat-message-list"
      direction="column"
      align="stretch"
      style={{ height: '100%', flex: 1 }}
    >
      <Virtuoso
        atBottomStateChange={setAtBottom}
        atBottomThreshold={60}
        computeItemKey={(index, item) => item.id || index}
        data={messages}
        followOutput={'auto'}
        initialTopMostItemIndex={messages?.length - 1}
        itemContent={itemContent}
        overscan={overscan}
        ref={virtuosoRef}
      />
      <div
        style={{
          position: 'absolute',
          right: '50%',
          transform: 'translateX(+50%)',
          bottom: 0,
          zIndex: 1,
        }}
      >
        <ScrollBottomHandlerButton
          atBottom={atBottom}
          autoScroll={isStreaming}
          onScrollToBottom={(type) => {
            const virtuoso = virtuosoRef.current;
            switch (type) {
              case 'auto': {
                virtuoso?.scrollToIndex({
                  align: 'end',
                  behavior: 'auto',
                  index: 'LAST',
                });
                break;
              }
              case 'click': {
                virtuoso?.scrollToIndex({
                  align: 'end',
                  behavior: 'smooth',
                  index: 'LAST',
                });
                break;
              }
            }
          }}
        />
      </div>
    </BAIFlex>
  );
};

export default VirtualChatMessageList;
