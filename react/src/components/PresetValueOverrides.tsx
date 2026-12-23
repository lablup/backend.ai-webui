/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PresetOverrides } from '../helper/presetValueOverrides';
import PresetValueFields from './PresetValueFields';
import { Collapsible } from '@lablup/ui-common/Collapsible';
import { BAIFlex, BAISkeleton, BAIText } from 'backend.ai-ui';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface PresetValueOverridesHandle {
  /** The changed values, or `null` after showing what stops them. */
  getOverrides: () => Promise<PresetOverrides | null>;
}

interface PresetValueOverridesProps {
  presetId: string;
  projectId?: string | null;
  ref?: React.Ref<PresetValueOverridesHandle>;
}

/**
 * The values of a deployment revision preset, each changeable on its own. They
 * are read when the list is first opened; until then the handle stays empty.
 * Mount it with `key={presetId}`: another preset starts with nothing changed.
 */
const PresetValueOverrides: React.FC<PresetValueOverridesProps> = ({
  presetId,
  projectId,
  ref,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [changedCount, setChangedCount] = useState(0);

  return (
    <Collapsible
      isOpen={isOpen}
      onOpenChange={(next) => {
        setIsOpen(next);
        if (next) setHasOpened(true);
      }}
      trigger={
        <BAIFlex gap="sm" wrap="wrap">
          <span>{t('deployment.PresetValues')}</span>
          {changedCount > 0 ? (
            <BAIText type="secondary">
              {t('deployment.ChangedFromPresetCount', { count: changedCount })}
            </BAIText>
          ) : null}
        </BAIFlex>
      }
    >
      {hasOpened ? (
        <Suspense fallback={<BAISkeleton />}>
          <PresetValueFields
            ref={ref}
            presetId={presetId}
            projectId={projectId}
            onChangedCountChange={setChangedCount}
            onInvalid={() => setIsOpen(true)}
          />
        </Suspense>
      ) : null}
    </Collapsible>
  );
};

export default PresetValueOverrides;
