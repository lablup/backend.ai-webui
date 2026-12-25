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
 * `Omit<TourProps, 'steps'>` to the two props the sole consumer
 * (`AdminDeploymentPresetSettingPageContent`) actually passes (`open`,
 * `onClose`). The lab Tour's surface is entirely different, so the blanket
 * antd-prop passthrough (`{...otherProps}`) had nothing left to carry.
 * `onClose` loses antd's mouse-event argument — the consumer ignores it.
 */
interface PresetValidationTourProps {
  open?: boolean;
  onClose?: () => void;
}

interface TourTargets {
  card: HTMLElement;
  extra: HTMLElement | null;
  nav: HTMLElement | null;
}

const PresetValidationTour: React.FC<PresetValidationTourProps> = ({
  open,
  onClose,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [hasOpened, setHasOpened] = useBAISettingUserState(
    'has_opened_tour_deployment_preset_validation',
  );

  // PILOT-DECISION: antd Tour took lazy function targets
  // (`target: () => HTMLElement`); a lab `Tour` step reads `anchorRef.current`
  // when it starts, so the DOM queries run in an effect and the resolved
  // elements are handed to the steps as literal ref objects.
  // The action-slot anchor is `.bai-card__extra` — `BAICard` emits a
  // BAI-namespaced class for exactly this purpose (see the comment on its
  // header row).
  const isActive = !!open && !hasOpened;

  const targets = useTourTargets<TourTargets>(isActive, () => {
    const card = document.getElementsByClassName('bai-card-error')?.[0] as
      HTMLElement | undefined;
    if (!card) {
      return null;
    }
    return {
      card,
      extra: card.querySelector<HTMLElement>('.bai-card__extra'),
      nav: document.querySelector<HTMLElement>(
        '[data-test-id="deployment-preset-step-navigation"]',
      ),
    };
  });

  if (!isActive || !targets) return null;

  const handleDismiss = () => {
    onClose?.();
    setHasOpened(true);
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
          title: t('tourGuide.deploymentPreset.ValidationErrorTitle'),
          body: t('tourGuide.deploymentPreset.ValidationErrorText'),
        },
        ...(targets.extra
          ? [
              {
                id: 'extra',
                anchorRef: { current: targets.extra },
                title: t('tourGuide.deploymentPreset.ValidationErrorTitle'),
                body: t(
                  'tourGuide.deploymentPreset.FixErrorFieldByModifyButton',
                ),
              },
            ]
          : []),
        ...(targets.nav
          ? [
              {
                id: 'nav',
                anchorRef: { current: targets.nav },
                title: t('tourGuide.deploymentPreset.ValidationErrorTitle'),
                body: t('tourGuide.deploymentPreset.FixErrorAndTryAgainText'),
              },
            ]
          : []),
      ]}
    />
  );
};

export default PresetValidationTour;
