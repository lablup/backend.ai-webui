/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionLauncherStorageStepVFolderStateQuery } from '../../../__generated__/SessionLauncherStorageStepVFolderStateQuery.graphql';
import { App } from '../../../app-shim';
import FolderCreateModal from '../../../components/FolderCreateModal';
import { useFolderExplorerOpener } from '../../../components/FolderExplorerOpener';
import { Form, type FormInstance } from '../../../form-engine';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useAccessibleProjects } from '../../../hooks/useAccessibleProjects';
import { useMountableStorageHosts } from '../../../hooks/useMountableStorageHosts';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import type { ProjectContext } from '../../../types/projectContext';
import type { SessionLauncherFormValue } from '../SessionLauncherPage';
import {
  BAIVFolderMountConfigInput,
  mountableVFolderScope,
  type BAIVFolderMountConfigInputRef,
  useSuspendedAutoMountedVFolders,
  useVFolderMountConfigFormRule,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';
import type { Environment } from 'relay-runtime';

const READY_POLL_INTERVAL_MS = 1000;
const READY_POLL_TIMEOUT_MS = 30 * 1000;

type VFolderWaitResult = 'ready' | 'failed' | 'timeout' | 'cancelled';

const waitUntilVFolderReady = async (
  env: Environment,
  vfolderId: string,
  isCancelled: () => boolean,
): Promise<VFolderWaitResult> => {
  const deadline = Date.now() + READY_POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const data = await fetchQuery<SessionLauncherStorageStepVFolderStateQuery>(
      env,
      graphql`
        query SessionLauncherStorageStepVFolderStateQuery($id: UUID!) {
          vfolder(id: $id) {
            state
          }
        }
      `,
      { id: vfolderId },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(() => undefined);
    if (isCancelled()) return 'cancelled';
    const state = data?.vfolder?.state;
    if (state === 'READY') return 'ready';
    if (state === 'FAILED' || state === 'DELETED' || state === 'PURGING') {
      return 'failed';
    }
    await new Promise((resolve) => setTimeout(resolve, READY_POLL_INTERVAL_MS));
    if (isCancelled()) return 'cancelled';
  }
  return 'timeout';
};

const SessionLauncherStorageStep: React.FC<{
  form: FormInstance<SessionLauncherFormValue>;
  project: ProjectContext;
}> = ({ form, project }) => {
  'use memo';
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const mountConfigInputRef = useRef<BAIVFolderMountConfigInputRef>(null);
  const { t } = useTranslation();
  const { message } = App.useApp();
  const relayEnv = useRelayEnvironment();
  // The project this step shows; null once the step is gone.
  const shownProjectIdRef = useRef<string | null>(null);
  useEffect(() => {
    shownProjectIdRef.current = project.id;
    return () => {
      shownProjectIdRef.current = null;
    };
  }, [project.id]);

  const baiClient = useSuspendedBackendaiClient();
  const { isDirectorySizeVisible } = useEffectiveLoginConfig();
  const { personalProject } = useAccessibleProjects();
  const scope = mountableVFolderScope(baiClient.user_uuid, project.id);
  const mountableHosts = useMountableStorageHosts();
  // Shares the query the input reads, so the input's refetch reaches this rule.
  const { autoMountedFolders } = useSuspendedAutoMountedVFolders({
    scope,
    mountableHosts,
  });
  const mountConfigRule = useVFolderMountConfigFormRule({ autoMountedFolders });
  const { generateFolderPath } = useFolderExplorerOpener();

  return (
    <>
      {/* The outer item keeps the form's text scale; the named one still blocks
          submit but `help={false}` stops it echoing the rows' own errors. */}
      <Form.Item>
        <Form.Item
          name="vfolderMounts"
          rules={[mountConfigRule]}
          noStyle
          help={false}
        >
          <BAIVFolderMountConfigInput
            ref={mountConfigInputRef}
            isDirectorySizeVisible={isDirectorySizeVisible}
            scope={scope}
            mountableHosts={mountableHosts}
            folderExplorerPath={generateFolderPath}
            onClickCreateFolder={() => setIsCreateModalOpen(true)}
          />
        </Form.Item>
      </Form.Item>
      <FolderCreateModal
        open={isCreateModalOpen}
        project={project}
        autoMountScopeType={
          project.id === personalProject?.id ? 'USER' : 'PROJECT'
        }
        onRequestClose={(response, autoMountResponse) => {
          setIsCreateModalOpen(false);
          if (!response) return;
          mountConfigInputRef.current?.refetch();
          if (autoMountResponse) return;
          const vfolderId = response.entityId;
          // A new folder is CREATING, and the selection lookup keeps only READY
          // folders, so the folder joins the selection once it is READY.
          const createdInProjectId = project.id;
          // `message.loading` is not implemented in the app shim.
          const closeNotice = message.info({
            content: t('session.FolderStillCreating'),
            duration: 0,
          });
          void waitUntilVFolderReady(
            relayEnv,
            vfolderId,
            () => shownProjectIdRef.current !== createdInProjectId,
          ).then((result) => {
            closeNotice();
            if (result === 'cancelled') return;
            if (result === 'failed') {
              message.error(t('data.folders.FolderCreationFailed'));
              return;
            }
            if (result === 'timeout') {
              message.warning(t('session.FolderStillCreating'));
              return;
            }
            mountConfigInputRef.current?.refetch();
            const mounts = form.getFieldValue('vfolderMounts') ?? [];
            if (_.some(mounts, (mount) => mount.vfolderId === vfolderId)) {
              return;
            }
            form.setFieldValue('vfolderMounts', [
              ...mounts,
              {
                vfolderId,
                name: response.name,
                mountDestination: '',
                subpath: '',
              },
            ]);
          });
        }}
      />
    </>
  );
};

export default SessionLauncherStorageStep;
