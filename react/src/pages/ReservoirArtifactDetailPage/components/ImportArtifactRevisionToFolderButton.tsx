/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ImportArtifactRevisionToFolderButtonFragment$key } from '../../../__generated__/ImportArtifactRevisionToFolderButtonFragment.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIButton, BAIButtonProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { FolderInput } from 'lucide-react';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

export interface ImportArtifactRevisionToFolderButtonProps extends BAIButtonProps {
  loading?: boolean;
  revisionsFrgmt: ImportArtifactRevisionToFolderButtonFragment$key;
}

const ImportArtifactRevisionToFolderButton: React.FC<
  ImportArtifactRevisionToFolderButtonProps
> = ({ revisionsFrgmt, ...buttonProps }) => {
  'use memo';
  const { token } = useTheme();
  const revisions =
    useFragment<ImportArtifactRevisionToFolderButtonFragment$key>(
      graphql`
        fragment ImportArtifactRevisionToFolderButtonFragment on ArtifactRevision
        @relay(plural: true) {
          status
        }
      `,
      revisionsFrgmt,
    );

  const isDownloadable = _.some(
    revisions,
    (revision) => revision.status === 'SCANNED',
  );

  const isDisabled =
    !isDownloadable || buttonProps.disabled || buttonProps.loading;

  return (
    <BAIButton
      icon={<FolderInput />}
      disabled={isDisabled}
      type="text"
      style={{
        color: isDisabled
          ? token('--color-text-disabled')
          : token('--color-info'),
        background: isDisabled
          ? token('--color-bg-container-disabled')
          : token('--color-info-bg'),
        ...buttonProps.style,
      }}
      {..._.omit(buttonProps, ['disabled', 'loading'])}
    />
  );
};

export default ImportArtifactRevisionToFolderButton;
