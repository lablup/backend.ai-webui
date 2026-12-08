/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { addNumberWithUnits } from '../helper';
import { useSuspendedBackendaiClient } from '../hooks';
import { usePainKiller } from '../hooks/usePainKiller';
import { useSessionCreationNotification } from '../hooks/useStartSession';
import type { SessionResources } from '../pages/SessionLauncherPage/SessionLauncherPage';
import { ProjectContextOrNull } from '../types/projectContext';
import BAIFormItem from './BAIFormItem';
import { EnvironmentImage } from './ImageList';
import ProjectSelect from './ProjectSelect';
import { List, ListItem } from '@lablup/ui-common/List';
import { Pagination } from '@lablup/ui-common/Pagination';
import { Text } from '@lablup/ui-common/Text';
import {
  BAISkeleton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIProjectResourceGroupSelect,
  generateRandomString,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Dispatch, SetStateAction, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ImageInstallModalInterface extends BAIModalProps {
  onRequestClose: () => void;
  selectedRows: EnvironmentImage[];
  setInstallingImages: Dispatch<SetStateAction<string[]>>;
}

// Project and resource group are explicit choices with no default and are not
// inherited from the list's project filter (FR-3415, ADR 0001).
const ImageInstallModal: React.FC<ImageInstallModalInterface> = ({
  onRequestClose,
  selectedRows,
  setInstallingImages,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { upsertSessionNotification } = useSessionCreationNotification();
  const painKiller = usePainKiller();
  const [listPage, setListPage] = useState(1);
  const LIST_PAGE_SIZE = 5;

  const [chosenProject, setChosenProject] =
    useState<ProjectContextOrNull>(null);
  const [chosenResourceGroup, setChosenResourceGroup] = useState<
    string | undefined
  >(undefined);
  const [isInstalling, setIsInstalling] = useState(false);

  const mapImages = () => {
    let hasInstalledImage = false;
    const imagesToInstall = selectedRows.filter((image) => {
      if (image.installed) hasInstalledImage = true;
      return !image.installed;
    });
    return { imagesToInstall, hasInstalledImage };
  };

  const { imagesToInstall, hasInstalledImage } = mapImages();

  const canInstall = !!chosenProject && !!chosenResourceGroup;

  const handleClick = async () => {
    if (!chosenProject || !chosenResourceGroup) return;
    const installProjectName = chosenProject.name;
    const installResourceGroup = chosenResourceGroup;

    setIsInstalling(true);
    try {
      const installPromises = imagesToInstall.map(async (image, index) => {
        const imageName = `${image?.registry}/${image?.namespace}:${image?.tag}`;

        const labels = (image?.labels ?? []).reduce<Record<string, string>>(
          (acc, label) => {
            if (label?.key && label?.value) {
              acc[label.key] = label.value;
            }
            return acc;
          },
          {},
        ); // Properly convert labels to a dictionary

        const shmem = labels['ai.backend.resource.preferred.shmem'] || '64m';
        const mem =
          addNumberWithUnits(
            _.get(_.find(image?.resource_limits, { key: 'mem' }), 'min') ??
              '256m',
            shmem,
            'm',
          ) ?? '320m'; // 320m = 256m + 64m

        const imageResource: SessionResources = {
          // The manager refuses a request that names the project both ways.
          ...(baiClient.isManagerVersionCompatibleWith('26.10.0a16')
            ? { project_id: chosenProject.id }
            : {
                group_name: installProjectName,
                domain: baiClient._config.domainName,
              }),
          type: 'batch',
          cluster_mode: 'single-node',
          cluster_size: 1,
          startupCommand: 'echo "Image is installed"',
          enqueueOnly: true,
          reuseIfExists: false,
          config: {
            resources: {
              ..._.mapValues(_.keyBy(image?.resource_limits, 'key'), 'min'),
              cpu: _.get(
                _.find(image?.resource_limits, { key: 'cpu' }),
                'min',
                1,
              ) as number,
              mem: mem,
            },
            resource_opts: {
              shmem,
            },
            scaling_group: installResourceGroup,
          },
        };

        const isGPURequired = _.some(
          ['cuda.device', 'cuda.shares'],
          (key) => key in (imageResource.config?.resources ?? {}),
        );

        if (isGPURequired && imageResource.config) {
          _.assign(imageResource.config.resources, {
            gpu: _.get(imageResource.config.resources, 'cuda.device', 0),
            fgpu: _.get(imageResource.config.resources, 'cuda.shares'),
          });
        }

        const resourceSlots = await baiClient.get_resource_slots();

        const keysToRemove = _.filter(
          ['cuda.device', 'cuda.shares', 'gpu', 'fgpu'],
          (key) => !(key in resourceSlots),
        );

        // Remove keys that are not available in the resource slots
        if (imageResource.config) {
          imageResource.config.resources = {
            ..._.omit(imageResource.config.resources ?? {}, keysToRemove),
            cpu: imageResource.config.resources?.cpu ?? 1,
            mem: imageResource.config.resources?.mem ?? '320m',
          };
        }

        // Image names contain `/` and `:`, which session names cannot hold.
        const installSessionName = `install-image-${generateRandomString(8)}-${index}`;

        try {
          const result = await baiClient.image.install(
            imageName,
            image?.architecture,
            imageResource,
            undefined,
            installSessionName,
          );
          return {
            imageId: image?.id,
            session: {
              sessionId: result?.sessionId,
              sessionName: installSessionName,
              servicePorts: [],
            },
          };
        } catch (error) {
          document.dispatchEvent(
            new CustomEvent('add-bai-notification', {
              detail: {
                open: true,
                type: 'error',
                message: painKiller.relieve((error as any).title),
                description: (error as any).message,
              },
            }),
          );
          return null;
        }
      });

      const results = await Promise.allSettled(installPromises);
      const succeeded = results.filter(
        (
          result,
        ): result is PromiseFulfilledResult<{
          imageId: string;
          session: {
            sessionId: string;
            sessionName: string;
            servicePorts: never[];
          };
        }> => result.status === 'fulfilled' && result.value !== null,
      );

      setInstallingImages(succeeded.map((result) => result.value.imageId));

      if (succeeded.length > 0) {
        const successCreations: Parameters<
          typeof upsertSessionNotification
        >[0] = succeeded.map((result) => ({
          status: 'fulfilled',
          value: result.value.session,
        }));
        await upsertSessionNotification(successCreations);
      }
    } finally {
      setIsInstalling(false);
      onRequestClose();
    }
  };

  return (
    <BAIModal
      {...modalProps}
      maskClosable={false}
      closable={!isInstalling}
      cancelButtonProps={{ disabled: isInstalling }}
      confirmLoading={isInstalling}
      onCancel={() => {
        if (isInstalling) return;
        onRequestClose();
      }}
      title={t('environment.CheckImageInstallation')}
      okText={t('environment.Install')}
      okButtonProps={{ disabled: !canInstall }}
      onOk={handleClick}
    >
      <BAIFlex direction="column" gap="md" align="start">
        {hasInstalledImage ? t('environment.InstalledImagesAreExcluded') : null}
        <Text>{t('environment.DescInstallRunsSession')}</Text>
        <div style={{ width: '100%' }}>
          <BAIFormItem
            label={t('environment.InstallSessionProject')}
            tooltip={t('environment.InstallSessionProjectTooltip')}
            required
          >
            {/* Suspense swallows BAIFormItem's injected props; values live in local state. */}
            <Suspense fallback={<BAISkeleton variant="input" />}>
              {/* Member projects only: a session in a non-member project could
                  not be seen or cleaned up by the admin who owns it. */}
              <ProjectSelect
                data-testid="image-install-project-select"
                domain={baiClient._config.domainName}
                value={chosenProject?.id ?? undefined}
                onSelectProject={(projectInfo) => {
                  setChosenProject(
                    projectInfo
                      ? {
                          id: projectInfo.projectId,
                          name: projectInfo.projectName,
                        }
                      : null,
                  );
                  // Resource groups are reachable per project.
                  setChosenResourceGroup(undefined);
                }}
              />
            </Suspense>
          </BAIFormItem>
          <BAIFormItem
            label={t('environment.InstallTargetResourceGroup')}
            tooltip={t('environment.InstallTargetResourceGroupTooltip')}
            required
            style={{ marginBottom: 0 }}
          >
            <Suspense fallback={<BAISkeleton variant="input" />}>
              {/* No autoSelectDefault: the target must be an explicit choice (FR-3415). */}
              <BAIProjectResourceGroupSelect
                key={chosenProject?.id ?? 'no-project'}
                data-testid="image-install-resource-group-select"
                projectName={chosenProject?.name ?? ''}
                projectId={chosenProject?.id}
                disabled={!chosenProject}
                value={chosenResourceGroup}
                onChange={(value) => setChosenResourceGroup(value)}
                style={{ width: '100%' }}
              />
            </Suspense>
          </BAIFormItem>
        </div>
        <BAIFlex
          direction="column"
          align="stretch"
          style={{
            width: '100%',
          }}
        >
          {(() => {
            const imageNames = imagesToInstall.map(
              (image) => `${image?.registry}/${image?.namespace}:${image?.tag}`,
            );
            const pagedNames = imageNames.slice(
              (listPage - 1) * LIST_PAGE_SIZE,
              listPage * LIST_PAGE_SIZE,
            );
            return (
              <>
                <List density="compact" hasDividers>
                  {pagedNames.map((item) => (
                    <ListItem key={item} label={item} />
                  ))}
                </List>
                {imageNames.length > LIST_PAGE_SIZE ? (
                  <Pagination
                    page={listPage}
                    onChange={setListPage}
                    totalItems={imageNames.length}
                    pageSize={LIST_PAGE_SIZE}
                    variant="count"
                    size="sm"
                  />
                ) : null}
              </>
            );
          })()}
        </BAIFlex>
        <Text>
          {t('environment.DescSignificantInstallTime')}&nbsp;
          {t('dialog.ask.DoYouWantToProceed')}
        </Text>
      </BAIFlex>
    </BAIModal>
  );
};
export default ImageInstallModal;
