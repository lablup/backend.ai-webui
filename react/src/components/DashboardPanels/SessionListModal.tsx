/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentUserInfo } from '../../hooks/backendai';
import { ResourceTableBody } from './ResourceTablePanel';
import { combineFilters } from './chartSources';
import { BAIModal, BAIUnmountAfterClose } from 'backend.ai-ui';
import React from 'react';

export interface SessionListSelection {
  /** The modal title. */
  title: string;
  /** A session minilang condition, e.g. `status in ["RUNNING"]`. */
  filter: string;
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
      ? combineFilters(
          `user_email == ${JSON.stringify(userInfo.email)}`,
          selection.filter,
        )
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

/** `field in [...]` (or `==` for one value) in the session minilang. */
export const sessionMinilangIn = (
  field: string,
  values: ReadonlyArray<string>,
): string =>
  values.length === 1
    ? `${field} == ${JSON.stringify(values[0])}`
    : `${field} in [${values.map((value) => JSON.stringify(value)).join(',')}]`;

export default SessionListModal;
