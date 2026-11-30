/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  webUIAssistantDrawerOpenState,
  webUIAssistantToggleRequestState,
} from '../../hooks/useShellPanels';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useAtomValue, useSetAtom } from 'jotai';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface WebUIAssistantHeaderButtonProps {
  'data-testid'?: string;
}

/** Opens and closes the WebUI Assistant drawer; `WebUIAssistant` (in MainLayout) owns the drawer. */
const WebUIAssistantHeaderButton: React.FC<WebUIAssistantHeaderButtonProps> = (
  props,
) => {
  'use memo';
  const { t } = useTranslation();
  const isOpen = useAtomValue(webUIAssistantDrawerOpenState);
  const requestToggle = useSetAtom(webUIAssistantToggleRequestState);

  return (
    <IconButton
      variant="ghost"
      label={isOpen ? t('button.Close') : t('webuiAssistant.Open')}
      tooltip={t('webuiAssistant.Open')}
      icon={<MessageCircle size="1em" />}
      aria-expanded={isOpen}
      onClick={() => requestToggle((count) => count + 1)}
      {...props}
    />
  );
};

export default WebUIAssistantHeaderButton;
