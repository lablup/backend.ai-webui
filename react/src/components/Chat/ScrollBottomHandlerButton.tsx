/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ChatLayoutScrollButton } from '@lablup/ui-common/Chat';
import { useEventNotStable } from 'backend.ai-ui';
import React, { useEffect } from 'react';

interface ScrollBottomHandlerButtonProps {
  autoScroll?: boolean;
  atBottom?: boolean;
  onScrollToBottom: (type: 'click' | 'auto') => void;
}

/** Astryx's scroll-to-bottom button, shared with the WebUI Assistant; it shows while the list is scrolled up. */
const ScrollBottomHandlerButton: React.FC<ScrollBottomHandlerButtonProps> = ({
  autoScroll,
  atBottom,
  ...props
}) => {
  'use memo';
  const onScrollToBottom = useEventNotStable(props.onScrollToBottom);

  useEffect(() => {
    if (atBottom && autoScroll) {
      onScrollToBottom?.('auto');
    }
  }, [atBottom, autoScroll, onScrollToBottom]);

  return (
    <ChatLayoutScrollButton
      isVisible={!atBottom}
      onClick={() => onScrollToBottom('click')}
    />
  );
};

export default ScrollBottomHandlerButton;
