/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatParameters } from './ChatModel';
import { ChatParametersSliders } from './ChatParametersSliders';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Popover } from '@lablup/ui-common/Popover';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ChatParametersButtonProps {
  parameters: ChatParameters;
  usingParameters: boolean;
  onChangeParameter: (
    usingParameters: boolean,
    parameters: ChatParameters,
  ) => void;
  size?: 'sm' | 'md';
}

/** The sliders icon button and its parameter popover, shared by the chat page and the WebUI Assistant. */
const ChatParametersButton: React.FC<ChatParametersButtonProps> = ({
  parameters,
  usingParameters,
  onChangeParameter,
  size,
}) => {
  'use memo';
  const { t } = useTranslation();

  return (
    <Popover
      content={
        <ChatParametersSliders
          parameters={parameters}
          usingParameters={usingParameters}
          onChangeParameter={onChangeParameter}
        />
      }
      placement="below"
      alignment="end"
      style={{ padding: 'var(--spacing-2)' }}
    >
      <Tooltip content={t('chatui.chat.parameter.Title')}>
        <IconButton
          variant="ghost"
          size={size}
          label={t('chatui.chat.parameter.Title')}
          icon={
            <SlidersHorizontal
              style={{
                color: usingParameters ? 'var(--color-accent)' : undefined,
              }}
              size="1em"
            />
          }
        />
      </Tooltip>
    </Popover>
  );
};

export default ChatParametersButton;
