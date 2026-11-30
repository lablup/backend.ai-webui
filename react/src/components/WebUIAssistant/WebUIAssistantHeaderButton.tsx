/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  webUIAssistantDrawerOpenState,
  webUIAssistantToggleRequestState,
} from '../../hooks/useShellPanels';
import { useThemeMode } from '../../hooks/useThemeMode';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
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
  // On the header band; the context stays on the button so the tooltip keeps the page's palette.
  const { isDarkMode } = useThemeMode();

  return (
    <Tooltip content={t('webuiAssistant.Open')} placement="start">
      <IconButton
        data-astryx-media={isDarkMode ? 'light' : 'dark'}
        variant="ghost"
        label={isOpen ? t('button.Close') : t('webuiAssistant.Open')}
        icon={<MessageCircle size="1em" />}
        aria-expanded={isOpen}
        onClick={() => requestToggle((count) => count + 1)}
        style={{ color: 'var(--color-icon-primary)' }}
        {...props}
      />
    </Tooltip>
  );
};

export default WebUIAssistantHeaderButton;
