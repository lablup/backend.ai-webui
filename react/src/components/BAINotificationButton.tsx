/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { lazyWithPreload } from '../helper/lazyWithPreload';
import { useBAINotificationState } from '../hooks/useBAINotification';
import useKeyboardShortcut from '../hooks/useKeyboardShortcut';
import { useNotificationDrawerState } from '../hooks/useShellPanels';
import { useThemeMode } from '../hooks/useThemeMode';
import './BAINotificationButton.css';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Kbd } from '@lablup/ui-common/Kbd';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIBadgeCount } from 'backend.ai-ui';
import { t } from 'i18next';
import * as _ from 'lodash-es';
import { Bell } from 'lucide-react';
import React, { Suspense, useEffect, useState } from 'react';

// Fetched once the shell is idle: on a cold first open the content area
// would make room for the drawer before the drawer could paint.
const [WEBUINotificationDrawer, loadDrawer] = lazyWithPreload(
  () => import('./WEBUINotificationDrawer'),
);

// Pure UI: badge + drawer toggle. Notification event handling and toast
// rendering live in the app-wide <NotificationHost /> (DefaultProviders),
// which stays mounted regardless of authentication state.
/**
 * PILOT-DECISION: the props no longer extend antd `ButtonProps` (P1 grep — the
 * single consumer, `WebUIHeader`, passes only `data-testid`). Astryx's
 * `IconButton` props are the natural base now that the render is one.
 */
type BAINotificationButtonProps = Pick<
  React.ComponentProps<typeof IconButton>,
  'style' | 'className' | 'isDisabled'
> & { 'data-testid'?: string };

const BAINotificationButton: React.FC<BAINotificationButtonProps> = ({
  ...props
}) => {
  const [notifications] = useBAINotificationState();
  const { isDarkMode } = useThemeMode();

  const [isOpenDrawer, setIsOpenDrawer] = useNotificationDrawerState();
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(isOpenDrawer);
  if (isOpenDrawer && !hasOpenedDrawer) setHasOpenedDrawer(true);
  useEffect(() => {
    const preload = () => void loadDrawer().catch(() => {});
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(preload, { timeout: 5000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(preload, 2000);
    return () => clearTimeout(id);
  }, []);

  useKeyboardShortcut(
    (event) => {
      if (event.key === ']') {
        event.preventDefault();
        setIsOpenDrawer((v) => !v);
      }
    },
    {
      skipShortcutOnMetaKey: true,
    },
  );

  const hasRunningBackgroundTask = _.some(notifications, (n) => {
    return n.backgroundTask?.status === 'pending';
  });

  // TRAP (measured, twice). `Tooltip` and the drawer render as inline SIBLINGS
  // of the trigger, not through a portal, so a `MediaTheme` wrapper around the
  // trigger reaches their panels too. The band context therefore sits on the
  // trigger BUTTON only, via `data-astryx-media` (QA-FINDINGS Q-10). The
  // tooltip's `Kbd` is coloured by the tooltip block of `ANTD_HOVER_PARITY`,
  // not by a `MediaTheme` wrapper — the dark palette's `--color-neutral`
  // equals the bubble (FR-3726).
  const bandMediaMode = isDarkMode ? 'light' : 'dark';

  return (
    <>
      {/* antd `Tooltip title` -> `content`; `placement="left"` -> `"start"`
          (Astryx uses logical placements — MAPPING §4). */}
      <Tooltip
        content={
          <>
            {t('notification.Notifications')} <Kbd keys="]" />
          </>
        }
        placement="start"
      >
        {/* antd icon-only `Button type="text"` -> `IconButton
            variant="ghost"`, which requires the accessible name antd let
            this button ship without (P8). The `Badge dot` overlay is
            MAPPING §3.8's NONE branch, already self-built once as
            `BAIBadgeCount`; antd `color="red"` becomes
            `variant="error"` (the closed-enum equivalent). */}
        <IconButton
          // `data-astryx-media` IS `MediaTheme`'s whole mechanism, applied at
          // element scope so the sibling tooltip panel cannot inherit it.
          data-astryx-media={bandMediaMode}
          variant="ghost"
          label={t('notification.Notifications')}
          icon={
            <BAIBadgeCount
              // The band's inversion stops at the overlay — see the .css.
              className="bai-notification-badge"
              hasDot={hasRunningBackgroundTask}
              variant="error"
              title={t('notification.Notifications')}
            >
              {/* On the glyph itself, not just the button: the badge wrapper
                  declares its own `color`, so it intercepts inheritance before
                  the icon sees it. `MediaTheme` remaps the token above. */}
              <Bell size="1em" style={{ color: 'var(--color-icon-primary)' }} />
            </BAIBadgeCount>
          }
          onClick={() => setIsOpenDrawer((v) => !v)}
          {...props}
          style={{ color: 'var(--color-icon-primary)', ...props.style }}
        />
      </Tooltip>
      {hasOpenedDrawer ? (
        <Suspense fallback={null}>
          <WEBUINotificationDrawer
            open={isOpenDrawer}
            onClose={() => setIsOpenDrawer((v) => !v)}
          />
        </Suspense>
      ) : null}
    </>
  );
};

export default BAINotificationButton;
