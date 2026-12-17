/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentUserInfo } from '../../hooks/backendai';
import { ResourceTableBody } from './ResourceTablePanel';
import { combineFilters } from './chartSources';
import {
  BAIModal,
  BAIUnmountAfterClose,
  type GraphQLFilter,
} from 'backend.ai-ui';
import React from 'react';

export interface SessionListSelection {
  /** The modal title. */
  title: string;
  /** A session filter, e.g. `{ state: { in: ['RUNNING'] } }`. */
  filter: GraphQLFilter;
}

/**
 * The sessions page's table in a modal, narrowed to `selection` within the
 * dashboard's scope; `isMine` keeps it to the viewer's own sessions.
 */
const SessionListModal: React.FC<{
  selection: SessionListSelection | null;
  isOpen: boolean;
  isMine?: boolean;
  fetchKey?: string;
  onClose: () => void;
}> = ({ selection, isOpen, isMine, fetchKey, onClose }) => {
  'use memo';
  const [userInfo] = useCurrentUserInfo();
  const filter =
    selection && isMine
      ? combineFilters(selection.filter, {
          userId: { equals: userInfo.uuid },
        })
      : selection?.filter;
  return (
    <BAIUnmountAfterClose>
      <BAIModal
        open={isOpen}
        title={selection?.title ?? ''}
        width={1400}
        footer={null}
        onCancel={onClose}
      >
        {selection ? (
          <ResourceTableBody
            descriptor={{ resourceType: 'session', filter }}
            fetchKey={fetchKey}
          />
        ) : null}
      </BAIModal>
    </BAIUnmountAfterClose>
  );
};

export default SessionListModal;
