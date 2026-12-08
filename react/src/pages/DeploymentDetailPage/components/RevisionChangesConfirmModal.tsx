/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RevisionDiffRow } from '../helper/revisionDiff';
import RevisionDiffTables from './RevisionDiffTables';
import { Banner } from '@lablup/ui-common/Banner';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIModal,
  BAISwitch,
  type BAIModalProps,
} from 'backend.ai-ui';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface RevisionChangesConfirmModalProps extends Omit<
  BAIModalProps,
  'children' | 'onOk'
> {
  /** The whole diff; only the changed rows are listed. */
  rows: ReadonlyArray<RevisionDiffRow>;
  leftTitle: React.ReactNode;
  rightTitle: React.ReactNode;
  /** Shown above the changes, e.g. what the confirm will do. */
  description?: React.ReactNode;
  /** Whether confirming rolls the deployment over to the new settings. */
  rollsOut: boolean;
  onOk: () => void;
}

/** The confirm step before a revision is added or applied: what changes, and nothing else. */
const RevisionChangesConfirmModal: React.FC<
  RevisionChangesConfirmModalProps
> = ({
  rows,
  leftTitle,
  rightTitle,
  description,
  rollsOut,
  onOk,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [revealsSecrets, setRevealsSecrets] = useState(false);
  const changedRows = rows.filter((row) => row.status !== 'same');
  const hasSecretRows = changedRows.some((row) => row.isSecret);

  return (
    <BAIModal width={960} {...modalProps} onOk={() => onOk()}>
      <BAIFlex direction="column" align="stretch" gap="md">
        {description ? <Text>{description}</Text> : null}
        {rollsOut ? (
          <Banner
            status="info"
            title={t('deployment.RollingUpdateKeepsEndpoint')}
          />
        ) : null}
        <BAIFlex gap="md" align="center" justify="between" wrap="wrap">
          <Text color="secondary">
            {t('deployment.CompareChangedCount', {
              count: changedRows.length,
            })}
          </Text>
          {hasSecretRows ? (
            <BAISwitch value={revealsSecrets} onChange={setRevealsSecrets}>
              {t('deployment.CompareRevealValues')}
            </BAISwitch>
          ) : null}
        </BAIFlex>
        {changedRows.length === 0 ? (
          <Text color="secondary">{t('deployment.CompareNoDifferences')}</Text>
        ) : (
          <RevisionDiffTables
            rows={changedRows}
            allRows={rows}
            leftTitle={leftTitle}
            rightTitle={rightTitle}
            revealsSecrets={revealsSecrets}
          />
        )}
      </BAIFlex>
    </BAIModal>
  );
};

export default RevisionChangesConfirmModal;
