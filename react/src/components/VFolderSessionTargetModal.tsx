/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../form-engine';
import { MOUNT_IN_SESSION_PERMISSION } from '../helper/storageHostPermission';
import { useCurrentDomainValue, useSuspendedBackendaiClient } from '../hooks';
import { useAccessibleProjects } from '../hooks/useAccessibleProjects';
import { useMergedAllowedStorageHostPermission } from '../hooks/useMergedAllowedStorageHostPermission';
import { useVHostInfo } from '../hooks/useVHostInfo';
import { ProjectContext } from '../types/projectContext';
import ProjectSelect from './ProjectSelect';
import { Banner } from '@lablup/ui-common/Banner';
import { VStack } from '@lablup/ui-common/Stack';
import {
  BAIModal,
  BAIModalProps,
  BAISelect,
  useProjectResourceGroups,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';

export interface VFolderSessionTarget {
  project: ProjectContext;
  resourceGroup: string;
}

interface VFolderSessionTargetModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  sessionKind: 'filebrowser' | 'sftp';
  /** Storage host of the folder the session mounts. */
  vfolderHost: string;
  /** Preselected when the user can enter it. */
  defaultProject: ProjectContext | null;
  okText: string;
  /** With a target, the OK button stays pending until the promise settles. */
  onRequestClose: (target?: VFolderSessionTarget) => void | Promise<void>;
}

/**
 * Asks where to run a File Browser / SFTP session for a folder whose own
 * project cannot run one, such as a personal folder (#12087). Suspends; the
 * caller places the boundary.
 */
const VFolderSessionTargetModal: React.FC<VFolderSessionTargetModalProps> = ({
  sessionKind,
  vfolderHost,
  defaultProject,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const currentDomain = useCurrentDomainValue();

  const { accessibleProjects, personalProject } = useAccessibleProjects();
  // Preselect a general project; the personal project comes last because it
  // usually has no resource group.
  const generalProjects: ProjectContext[] = _.sortBy(
    _.flatMap(accessibleProjects, (p) =>
      p?.id && p?.name && p.type === 'GENERAL'
        ? [{ id: p.id, name: p.name }]
        : [],
    ),
    'name',
  );
  const initialProject: ProjectContext | null =
    _.find(generalProjects, { id: defaultProject?.id }) ??
    generalProjects[0] ??
    personalProject ??
    null;

  const [project, setProject] = useState<ProjectContext | null>(initialProject);
  const [pickedResourceGroup, setPickedResourceGroup] = useState<string>();
  const [isPendingProjectChange, startProjectChange] = useTransition();

  // Every query below is keyed to the chosen project, so a change suspends
  // inside the transition and the modal keeps showing the previous values.
  const { unitedAllowedPermissionByVolume } =
    useMergedAllowedStorageHostPermission(
      currentDomain,
      project?.id ?? null,
      baiClient?._config?.accessKey,
    );
  const { vhostInfo } = useVHostInfo(project?.id ?? '');
  const { resourceGroups } = useProjectResourceGroups(project?.name ?? '', {
    projectId: project?.id,
  });

  const resourceGroupNames =
    sessionKind === 'sftp'
      ? (vhostInfo?.volume_info[vfolderHost]?.sftp_scaling_groups ?? [])
      : _.map(resourceGroups, 'name');
  const resourceGroup =
    pickedResourceGroup && resourceGroupNames.includes(pickedResourceGroup)
      ? pickedResourceGroup
      : (_.find(resourceGroupNames, (name) => name === 'default') ??
        resourceGroupNames[0]);

  const hasMountPermission =
    !!project &&
    _.includes(
      unitedAllowedPermissionByVolume[vfolderHost],
      MOUNT_IN_SESSION_PERMISSION,
    );

  const projectProblem =
    project && !hasMountPermission
      ? t('data.explorer.SelectedProjectHasNoMountPermission')
      : undefined;
  const resourceGroupProblem =
    project && _.isEmpty(resourceGroupNames)
      ? sessionKind === 'sftp'
        ? t('data.explorer.NoSFTPResourceGroupInSelectedProject')
        : t('data.explorer.NoResourceGroupInSelectedProject')
      : undefined;

  return (
    <BAIModal
      width={480}
      okButtonProps={{
        disabled:
          !project ||
          !resourceGroup ||
          !!projectProblem ||
          isPendingProjectChange,
      }}
      {...modalProps}
      onOk={async () => {
        if (project && resourceGroup) {
          await onRequestClose({ project, resourceGroup });
        }
      }}
      onCancel={() => onRequestClose()}
    >
      <VStack gap={4}>
        <Banner
          role="status"
          status="info"
          title={t('data.explorer.SessionTargetDescription')}
        />
        <Form layout="vertical">
          <Form.Item
            label={t('session.launcher.Project')}
            required
            validateStatus={projectProblem ? 'error' : undefined}
            help={projectProblem}
          >
            <ProjectSelect
              aria-label={t('session.launcher.Project')}
              domain={currentDomain}
              personalProject={personalProject}
              lockPersonalProject={false}
              labelPersonalProjectAsMine
              showSearch
              style={{ width: '100%' }}
              value={project?.id}
              loading={isPendingProjectChange}
              onSelectProject={(projectInfo) => {
                startProjectChange(() => {
                  setProject({
                    id: projectInfo.projectId,
                    name: projectInfo.projectName,
                  });
                  setPickedResourceGroup(undefined);
                });
              }}
            />
          </Form.Item>
          <Form.Item
            label={t('session.launcher.ResourceGroup')}
            required
            validateStatus={resourceGroupProblem ? 'error' : undefined}
            help={resourceGroupProblem}
          >
            <BAISelect
              aria-label={t('session.launcher.ResourceGroup')}
              style={{ width: '100%' }}
              value={resourceGroup}
              disabled={_.isEmpty(resourceGroupNames)}
              loading={isPendingProjectChange}
              options={_.map(resourceGroupNames, (name) => ({
                value: name,
                label: name,
              }))}
              onChange={(value) => setPickedResourceGroup(value as string)}
            />
          </Form.Item>
        </Form>
      </VStack>
    </BAIModal>
  );
};

export default VFolderSessionTargetModal;
