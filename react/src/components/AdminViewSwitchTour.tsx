/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useEffectiveAdminRole } from '../hooks/useCurrentUserProjectRoles';
import { useRouteScope } from '../hooks/useRouteScope';
import BAITour from './BAITour';
import useTourTargets from './useTourTargets';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { TourStep } from '@lablup/ui-common/lab';
import { BAIModal } from 'backend.ai-ui';
import { atom, useAtom } from 'jotai';
import { CircleUserRound, LogIn } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Kept for the page's lifetime: the stored flag is rolled back when saving the
// account settings fails, and a dismissed tour must not reopen then (#11772).
const dismissedToursAtom = atom<{ admin: boolean; user: boolean }>({
  admin: false,
  user: false,
});

/**
 * Shows a superadmin, once each, where the user menu switches between the
 * system admin pages and the user view.
 */
const AdminViewSwitchTour: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const isSuperAdmin = useEffectiveAdminRole() === 'superadmin';
  const scope = useRouteScope();
  const [hasOpenedBackToUserView, setHasOpenedBackToUserView] =
    useBAISettingUserState('has_opened_tour_back_to_user_view');
  const [hasOpenedBackToAdminSettings, setHasOpenedBackToAdminSettings] =
    useBAISettingUserState('has_opened_tour_back_to_admin_settings');
  // The admin tour opens with a target-less intro, which a TourStep cannot
  // render (it anchors a Popover), so that step is a modal.
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [dismissedTours, setDismissedTours] = useAtom(dismissedToursAtom);

  const isAdminTour =
    isSuperAdmin &&
    scope === 'admin' &&
    !hasOpenedBackToUserView &&
    !dismissedTours.admin;
  const isUserTour =
    isSuperAdmin &&
    scope === 'project' &&
    !hasOpenedBackToAdminSettings &&
    !dismissedTours.user;
  const isIntroShown = isAdminTour && !isIntroDone;
  const isSpotlightActive = (isAdminTour && isIntroDone) || isUserTour;

  const target = useTourTargets<HTMLElement>(isSpotlightActive, () =>
    document.querySelector<HTMLElement>('[data-testid="user-dropdown-button"]'),
  );

  const dismiss = () => {
    if (isAdminTour) {
      setDismissedTours((prev) => ({ ...prev, admin: true }));
      setHasOpenedBackToUserView(true);
    } else {
      setDismissedTours((prev) => ({ ...prev, user: true }));
      setHasOpenedBackToAdminSettings(true);
    }
  };

  if (isIntroShown) {
    return (
      <BAIModal
        open
        title={t('tourGuide.adminViewSwitch.AdminLandingTitle')}
        okText={t('button.Next')}
        onOk={() => setIsIntroDone(true)}
        onCancel={dismiss}
        maskClosable={false}
        footer={(_, { OkBtn }) => (
          <HStack justify="end">
            <OkBtn />
          </HStack>
        )}
      >
        <VStack gap={3}>
          <Text>{t('tourGuide.adminViewSwitch.AdminLandingText')}</Text>
          {[
            {
              icon: <LogIn size="1.25em" />,
              title: t('tourGuide.adminViewSwitch.AdminLandingStartTitle'),
              text: t('tourGuide.adminViewSwitch.AdminLandingStartText'),
            },
            {
              icon: <CircleUserRound size="1.25em" />,
              title: t('tourGuide.adminViewSwitch.AdminLandingMenuTitle'),
              text: t('tourGuide.adminViewSwitch.AdminLandingMenuText'),
            },
          ].map(({ icon, title, text }) => (
            <HStack key={title} align="start" gap={2}>
              {/* `1lh` is the title's line box, so the icon centres on the
                  first line rather than on the whole item. */}
              <HStack align="center" style={{ height: '1lh', flexShrink: 0 }}>
                {icon}
              </HStack>
              <VStack gap={1}>
                <Text weight="semibold">{title}</Text>
                <Text color="secondary">{text}</Text>
              </VStack>
            </HStack>
          ))}
        </VStack>
      </BAIModal>
    );
  }

  if (!isSpotlightActive || !target) return null;

  return (
    <BAITour
      // Remount when the tour switches, so each starts at its own first step.
      key={isAdminTour ? 'admin' : 'user'}
      isActive
      hasBackdrop
      // A backdrop click must not end the tour. An outside click still does,
      // via the step popover's light dismiss, which TourStep does not expose.
      onDismiss={(source) => {
        if (source !== 'backdrop') dismiss();
      }}
    >
      <TourStep
        targetRef={{ current: target }}
        heading={
          isAdminTour
            ? t('tourGuide.adminViewSwitch.BackToUserViewTitle')
            : t('tourGuide.adminViewSwitch.BackToAdminSettingsTitle')
        }
      >
        {isAdminTour
          ? t('tourGuide.adminViewSwitch.BackToUserViewText')
          : t('tourGuide.adminViewSwitch.BackToAdminSettingsText')}
      </TourStep>
    </BAITour>
  );
};

export default AdminViewSwitchTour;
