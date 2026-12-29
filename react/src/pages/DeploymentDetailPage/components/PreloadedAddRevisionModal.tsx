/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PreloadedAddRevisionModalPresetCountQuery } from '../../../__generated__/PreloadedAddRevisionModalPresetCountQuery.graphql';
import DeploymentAddRevisionModal from './DeploymentAddRevisionModal';
import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { graphql, usePreloadedQuery, type PreloadedQuery } from 'react-relay';

export const AddRevisionPresetCountQuery = graphql`
  query PreloadedAddRevisionModalPresetCountQuery {
    deploymentRevisionPresets(
      orderBy: [{ field: RANK, direction: "ASC" }]
      first: 1
    ) {
      count
    }
  }
`;

type AddRevisionModalProps = Omit<
  React.ComponentProps<typeof DeploymentAddRevisionModal>,
  'hasNoPresets'
>;

interface PresetCountReaderProps extends AddRevisionModalProps {
  presetCountQueryRef: PreloadedQuery<PreloadedAddRevisionModalPresetCountQuery>;
}

const PresetCountReader: React.FC<PresetCountReaderProps> = ({
  presetCountQueryRef,
  ...modalProps
}) => {
  const { deploymentRevisionPresets } = usePreloadedQuery(
    AddRevisionPresetCountQuery,
    presetCountQueryRef,
  );
  return (
    <DeploymentAddRevisionModal
      {...modalProps}
      hasNoPresets={deploymentRevisionPresets?.count === 0}
    />
  );
};

interface PreloadedAddRevisionModalProps extends AddRevisionModalProps {
  presetCountQueryRef:
    | PreloadedQuery<PreloadedAddRevisionModalPresetCountQuery>
    | null
    | undefined;
}

/**
 * The Add Revision modal, opened with an already requested preset count.
 * Call the query loader and set `open` in one transition: the opener keeps its
 * loading state, and the page stays on screen, until the count arrives.
 */
const PreloadedAddRevisionModal: React.FC<PreloadedAddRevisionModalProps> = ({
  presetCountQueryRef,
  ...modalProps
}) => {
  if (!presetCountQueryRef) return null;
  return (
    // A failed count is expected and not fatal: the preset select reports its
    // own state, so the modal opens with the form.
    <ErrorBoundary
      fallbackRender={() => (
        <DeploymentAddRevisionModal {...modalProps} hasNoPresets={false} />
      )}
    >
      <PresetCountReader
        {...modalProps}
        presetCountQueryRef={presetCountQueryRef}
      />
    </ErrorBoundary>
  );
};

export default PreloadedAddRevisionModal;
