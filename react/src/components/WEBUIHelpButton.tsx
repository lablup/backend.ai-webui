/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useOpenHelp } from '../hooks/useHelpURL';
import { useThemeMode } from '../hooks/useThemeMode';
import { IconButton, type IconButtonProps } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { CircleHelp } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

// PILOT-DECISION: antd `Button type="text" icon href target="_blank"` →
// Astryx `IconButton variant="ghost"` + `window.open` (MAPPING §3.3).
// `IconButton` has no `href` (it renders a <button>), and MAPPING's `href`
// branch (`Link`) would drop the header's icon-button chrome. The anchor
// affordances (middle-click, "copy link address") are lost; the click
// behaviour and the new-tab target are identical.
interface WEBUIHelpButtonProps {
  'data-testid'?: string;
  size?: IconButtonProps['size'];
  /** On the header's accent band: the glyph takes the band's on-dark/on-light colour. */
  isOnHeaderBand?: boolean;
}
const WEBUIHelpButton: React.FC<WEBUIHelpButtonProps> = ({
  isOnHeaderBand,
  ...props
}) => {
  'use memo';
  const { t } = useTranslation();
  const openHelp = useOpenHelp();
  // The band context stays on the button so the tooltip keeps the page's palette.
  const { isDarkMode } = useThemeMode();
  if (!openHelp) return null;

  return (
    <Tooltip content={t('webui.menu.Help')} placement="start">
      <IconButton
        data-astryx-media={
          isOnHeaderBand ? (isDarkMode ? 'light' : 'dark') : undefined
        }
        variant="ghost"
        label={t('webui.menu.Help')}
        icon={<CircleHelp size="1em" />}
        onClick={openHelp}
        style={
          isOnHeaderBand ? { color: 'var(--color-icon-primary)' } : undefined
        }
        {...props}
      />
    </Tooltip>
  );
};

export default WEBUIHelpButton;
