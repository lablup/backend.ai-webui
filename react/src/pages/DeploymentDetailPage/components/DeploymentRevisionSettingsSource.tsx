/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionSettingsSource_revision$key } from '../../../__generated__/DeploymentRevisionSettingsSource_revision.graphql';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentRevisionSettingsSourceProps {
  revisionFrgmt: DeploymentRevisionSettingsSource_revision$key;
}

/** Where a revision's settings came from, as plain text for the caller to style. */
const DeploymentRevisionSettingsSource: React.FC<
  DeploymentRevisionSettingsSourceProps
> = ({ revisionFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const revision = useFragment(
    graphql`
      fragment DeploymentRevisionSettingsSource_revision on ModelRevision {
        revisionPresetId
        revisionPreset {
          name
        }
      }
    `,
    revisionFrgmt,
  );

  // The manager clears `revisionPresetId` when the preset is deleted, so "set
  // directly" also covers that; a preset the user cannot read has no name.
  // TODO(needs-backend): a revision keeps only its preset's id and presets are
  // edited in place, so "N settings changed from the preset" cannot follow (#12031).
  return (
    <>
      {revision.revisionPresetId
        ? revision.revisionPreset?.name
          ? t('deployment.revisionSettings.BasedOnPreset', {
              name: revision.revisionPreset.name,
            })
          : t('deployment.revisionSettings.BasedOnUnnamedPreset')
        : t('deployment.revisionSettings.SetDirectly')}
    </>
  );
};

export default DeploymentRevisionSettingsSource;
