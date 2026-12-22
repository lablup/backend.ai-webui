/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAITour from '../../../components/BAITour';
import useTourTargets from '../../../components/useTourTargets';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { TourStep } from '@lablup/ui-common/lab';
import React from 'react';
import { useTranslation } from 'react-i18next';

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
      isActive
      hasBackdrop
      isStepCountShown
      onDismiss={handleDismiss}
      // One entry per rendered step, in step order (nulls are skipped below).
      scrollTargets={[targets.card, targets.extra, targets.nav].filter(
        (el): el is HTMLElement => el != null,
      )}
    >
      <TourStep
        targetRef={{ current: targets.card }}
        heading={t('tourGuide.deploymentPreset.ValidationErrorTitle')}
      >
        {t('tourGuide.deploymentPreset.ValidationErrorText')}
      </TourStep>
      {targets.extra ? (
        <TourStep
          targetRef={{ current: targets.extra }}
          heading={t('tourGuide.deploymentPreset.ValidationErrorTitle')}
        >
          {t('tourGuide.deploymentPreset.FixErrorFieldByModifyButton')}
        </TourStep>
      ) : null}
      {targets.nav ? (
        <TourStep
          targetRef={{ current: targets.nav }}
          heading={t('tourGuide.deploymentPreset.ValidationErrorTitle')}
        >
          {t('tourGuide.deploymentPreset.FixErrorAndTryAgainText')}
        </TourStep>
      ) : null}
    </BAITour>
  );
};

export default PresetValidationTour;
