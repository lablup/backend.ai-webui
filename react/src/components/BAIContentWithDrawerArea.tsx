/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  notificationDrawerOpenState,
  webUIAssistantDrawerOpenState,
} from '../hooks/useShellPanels';
import './BAIContentWithDrawerArea.css';
import { useBAIBreakpoint } from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import React from 'react';

interface Props {
  drawerWidth?: number;
  className?: string;
  children?: React.ReactNode;
}

type DrawerStyle = 'margin-style' | 'overlay-style';

const BAIContentWithDrawerArea: React.FC<Props> = ({
  drawerWidth = 256,
  ...contextProps
}) => {
  const isOpenDrawer = useAtomValue(notificationDrawerOpenState);
  const isAssistantDrawerOpen = useAtomValue(webUIAssistantDrawerOpenState);
  // ADR 0020 R3: JS behaviour branch — the drawer style is
  // a layout MODE, not a track layout, so it stays on the JS-side hook.
  const { xl } = useBAIBreakpoint();
  const drawerStyle: DrawerStyle =
    xl && isOpenDrawer ? 'margin-style' : 'overlay-style';
  // Docked at every width; below xl MainLayout makes room by showing the sidebar compact.
  const isAssistantDocked = isAssistantDrawerOpen;
  return (
    <div
      {...contextProps}
      className={
        `main-layout-main-content ${drawerStyle}` +
        (isOpenDrawer ? ' notification-drawer-open' : '') +
        (isAssistantDocked ? ' assistant-docked ' : ' ') +
        (contextProps.className || '')
      }
      style={
        {
          '--bai-drawer-area-width': `${drawerWidth}px`,
        } as React.CSSProperties
      }
    />
  );
};

export default BAIContentWithDrawerArea;
