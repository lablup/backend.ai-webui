/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatParameters } from './ChatModel';
import { ChatParametersSliders } from './ChatParametersSliders';
import { Button } from '@lablup/ui-common/Button';
import { Popover } from '@lablup/ui-common/Popover';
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
  isIconOnly?: boolean;
}

/** The parameters button and its popover, shared by the chat page and the WebUI Assistant. */
const ChatParametersButton: React.FC<ChatParametersButtonProps> = ({
  parameters,
  usingParameters,
  onChangeParameter,
  size,
  isIconOnly,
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
      <Button
        variant="secondary"
        size={size}
        label={t('chatui.chat.parameter.Title')}
        isIconOnly={isIconOnly}
        tooltip={isIconOnly ? t('chatui.chat.parameter.Title') : undefined}
        icon={
          <SlidersHorizontal
            style={{
              color: usingParameters ? 'var(--color-accent)' : undefined,
            }}
            size="1em"
          />
        }
      />
    </Popover>
  );
};

export default ChatParametersButton;
