/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAITour from '../../../components/BAITour';
import useTourTargets from '../../../components/useTourTargets';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * PILOT-DECISION: public props narrowed from antd's
 * `Omit<TourProps, 'steps'>` to the two the sole consumer
 * (`SessionLauncherPage`) actually reads (`open`, `onClose`). The lab Tour's
 * surface is entirely different, so the blanket antd-prop passthrough
 * (`{...otherProps}`) had nothing left to carry. `onClose` loses antd's mouse
 * event — the consumer ignores it. antd's `scrollIntoViewOptions` (passed as a
 * bare boolean at the call site) is what lab `Tour` does by default.
 */
interface SessionLauncherValidationTourProps {
  open?: boolean;
  onClose?: () => void;
  /** Accepted for source compatibility with the existing call site; lab
   *  `Tour` always scrolls the step's anchor into view. */
  scrollIntoViewOptions?: boolean;
}

interface TourTargets {
  card: HTMLElement;
  head: HTMLElement | null;
  nav: HTMLElement | null;
}

const SessionLauncherValidationTour: React.FC<
  SessionLauncherValidationTourProps
> = ({ open, onClose }) => {
  'use memo';
  const { t } = useTranslation();
  const [hasOpenedValidationTour, setHasOpenedValidationTour] =
    useBAISettingUserState('has_opened_tour_neo_session_validation');

  // A lab `Tour` step reads `anchorRef.current` when it starts, so the DOM
  // queries run in an effect and the resolved elements are handed to the
  // steps as literal ref objects.
  // The header anchor is `.bai-card__head` — `BAICard` emits a BAI-namespaced
  // class for exactly this purpose (see the comment on its header row).
  const isActive = !!open && !hasOpenedValidationTour;

  const targets = useTourTargets<TourTargets>(isActive, () => {
    const card = document.getElementsByClassName('bai-card-error')?.[0] as
      HTMLElement | undefined;
    if (!card) {
      return null;
    }
    return {
      card,
      head: card.querySelector<HTMLElement>('.bai-card__head'),
      nav: document.querySelector<HTMLElement>(
        '[data-test-id="neo-session-launcher-tour-step-navigation"]',
      ),
    };
  });

  if (!isActive || !targets) return null;

  const handleDismiss = () => {
    onClose?.();
    setHasOpenedValidationTour(true);
  };

  return (
    <BAITour
      hasBackdrop
      hasStepCount
      onEnd={handleDismiss}
      steps={[
        {
          id: 'card',
          anchorRef: { current: targets.card },
          title: t('tourGuide.neoSessionLauncher.ValidationErrorTitle'),
          body: t('tourGuide.neoSessionLauncher.ValidationErrorText'),
        },
        ...(targets.head
          ? [
              {
                id: 'head',
                anchorRef: { current: targets.head },
                title: t('tourGuide.neoSessionLauncher.ValidationErrorTitle'),
                body: t(
                  'tourGuide.neoSessionLauncher.FixErrorFieldByModifyButton',
                ),
              },
            ]
          : []),
        ...(targets.nav
          ? [
              {
                id: 'nav',
                anchorRef: { current: targets.nav },
                title: t('tourGuide.neoSessionLauncher.ValidationErrorTitle'),
                body: t('tourGuide.neoSessionLauncher.FixErrorAndTryAgainText'),
              },
            ]
          : []),
      ]}
    />
  );
};

export default SessionLauncherValidationTour;
