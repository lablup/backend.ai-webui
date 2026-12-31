/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useVFolderInvitations } from '../../../hooks/useVFolderInvitations';
import { Button } from '@lablup/ui-common/Button';
import { BAIAlert } from 'backend.ai-ui';
import { atom, useAtom } from 'jotai';
import { useQueryState } from 'nuqs';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

// The projects the notice has left: what was read for them may be out of date.
const leftProjectsAtom = atom<ReadonlySet<string>>(new Set<string>());

/** Tells that app invitations of the project wait, and opens the modal that answers them. */
const AppAddressInvitationAlert: React.FC<{ projectId: string }> = ({
  projectId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [invitations, { updateInvitations }] = useVFolderInvitations(
    { id: projectId },
    'ingress',
  );
  // `FolderInvitationResponseModalOpener` opens on `?invitation=app`.
  const [, setInvitationParam] = useQueryState('invitation', {
    history: 'replace',
  });

  const [leftProjects, setLeftProjects] = useAtom(leftProjectsAtom);
  // The first visit reads by itself; only a return reads again.
  const readAgain = useEffectEvent(() => {
    if (leftProjects.has(projectId)) updateInvitations();
  });
  useEffect(() => {
    readAgain();
    return () => {
      setLeftProjects((left) => new Set(left).add(projectId));
    };
  }, [projectId, setLeftProjects]);

  return invitations.length > 0 ? (
    <BAIAlert
      type="info"
      title={t('appAddress.PendingInvitations', { num: invitations.length })}
      action={
        <Button
          label={t('appAddress.ViewInvitations')}
          onClick={() => setInvitationParam('app')}
        />
      }
    />
  ) : null;
};

export default AppAddressInvitationAlert;
