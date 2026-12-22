/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useThemeMode } from '../hooks/useThemeMode';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Moon, Sun } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface WebUIThemeToggleButtonProps {
  'data-testid'?: string;
}

const WebUIThemeToggleButton: React.FC<WebUIThemeToggleButtonProps> = ({
  ...props
}) => {
  const { t } = useTranslation();
  const { isDarkMode, setThemeMode } = useThemeMode();

  return (
    <IconButton
      variant="ghost"
      label={
        isDarkMode ? t('userSettings.LightMode') : t('userSettings.DarkMode')
      }
      icon={isDarkMode ? <Sun size="1em" /> : <Moon size="1em" />}
      onClick={() => {
        setThemeMode(isDarkMode ? 'light' : 'dark');
      }}
      {...props}
    />
  );
};

export default WebUIThemeToggleButton;
