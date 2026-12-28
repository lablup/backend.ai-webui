/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../app-shim';
import { useSuspendedBackendaiClient } from '../hooks';
import { useResourceSlots } from '../hooks/backendai';
import { useSuspenseTanQuery } from '../hooks/reactQueryAlias';
import OverlayNetworkSettingModal from './OverlayNetworkSettingModal';
import SchedulerSettingModal from './SchedulerSettingModal';
import SettingList, { SettingGroup } from './SettingList';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { useQueryClient } from '@tanstack/react-query';
import { BAIUnmountAfterClose, useToggle } from 'backend.ai-ui';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type SchedulerType = 'fifo' | 'lifo' | 'drf' | 'fair-share';
export type ImagePullingBehavior = 'digest' | 'tag' | 'none';
export type SchedulerOptions = {
  num_retries_to_skip: string;
  [key: string]: string;
};
export type NetworkOptions = {
  mtu: string;
  [key: string]: string;
};

const defaultConfigurationsSettings: BAIConfigurationsSetting = {
  image_pulling_behavior: 'digest',
  cuda_gpu: false,
  cuda_fgpu: false,
  rocm_gpu: false,
  tpu: false,
  ipu: false,
  atom: false,
  atom_plus: false,
  atom_max: false,
  gaudi2: false,
  warboy: false,
  rngd: false,
  hyperaccel_lpu: false,
  schedulerType: 'fifo',
  scheduler: {
    num_retries_to_skip: '0',
  },
  network: {
    mtu: '',
  },
};

interface BAIConfigurationsSetting {
  image_pulling_behavior: ImagePullingBehavior;
  cuda_gpu: boolean;
  cuda_fgpu: boolean;
  rocm_gpu: boolean;
  tpu: boolean;
  ipu: boolean;
  atom: boolean;
  atom_plus: boolean;
  atom_max: boolean;
  gaudi2: boolean;
  warboy: boolean;
  rngd: boolean;
  hyperaccel_lpu: boolean;
  network: NetworkOptions;
  [key: string]: any;
}

const resourcesSlots: {
  [key: string]: keyof BAIConfigurationsSetting;
} = {
  'cuda.device': 'cuda_gpu',
  'cuda.shares': 'cuda_fgpu',
  'rocm.device': 'rocm_gpu',
  'tpu.device': 'tpu',
  'ipu.device': 'ipu',
  'atom.device': 'atom',
  'atom-plus.device': 'atom_plus',
  'atom-max.device': 'atom_max',
  'gaudi2.device': 'gaudi2',
  'warboy.device': 'warboy',
  'rngd.device': 'rngd',
  'hyperaccel-lpu.device': 'hyperaccel_lpu',
  'tt-n300.device': 'tt_n300',
};

// An unset key (`null`) means the manager's default, digest.
const toImagePullingBehavior = (value: string | null): ImagePullingBehavior => {
  if (value === null || value === 'digest') return 'digest';
  return value === 'tag' ? 'tag' : 'none';
};

const ConfigurationsSettingList = () => {
  const { t } = useTranslation();
  const [isOpenOverlayNetworkModal, { toggle: toggleOverlayNetworkModal }] =
    useToggle(false);
  const [isOpenSchedulerModal, { set: setIsOpenSchedulerModal }] =
    useToggle(false);
  const baiClient = useSuspendedBackendaiClient();
  const { message } = App.useApp();

  // Both reads suspend, and a failed one throws to the tab's BAIErrorBoundary.
  const [resourceSlots] = useResourceSlots();
  const queryClient = useQueryClient();
  const imagePullingBehaviorQueryKey = [
    'ConfigurationsSettingList',
    'imagePullingBehavior',
  ];
  const { data: imagePullingBehavior } =
    useSuspenseTanQuery<ImagePullingBehavior>({
      queryKey: imagePullingBehaviorQueryKey,
      queryFn: async () => {
        const { result } = await baiClient.setting.get(
          'docker/image/auto_pull',
        );
        return toImagePullingBehavior(result);
      },
      staleTime: 0,
    });
  const options: BAIConfigurationsSetting = {
    ...defaultConfigurationsSettings,
    ...Object.fromEntries(
      Object.keys(resourcesSlots).map((key) => [
        resourcesSlots[key],
        key in resourceSlots,
      ]),
    ),
    image_pulling_behavior: imagePullingBehavior,
  };

  const setImagePullingBehavior = async (value: ImagePullingBehavior) => {
    if (value !== imagePullingBehavior) {
      try {
        const { result } = await baiClient.setting.set(
          'docker/image/auto_pull',
          value,
        );
        if (result === 'ok') {
          // The manager accepted the value, so it is the stored one; no re-read to fail.
          queryClient.setQueryData(imagePullingBehaviorQueryKey, value);
          message.success(t('notification.SuccessfullyUpdated'));
        } else {
          message.error(t('settings.FailedToSaveSettings'));
        }
      } catch {
        message.error(t('settings.FailedToSaveSettings'));
      }
    }
  };

  const settingGroupList: SettingGroup[] = [
    {
      'data-testid': 'settings-general',
      title: t('settings.General'),
      settingItems: [
        {
          type: 'select',
          title: t('settings.ImagePullBehavior'),
          description: t('settings.DescImagePullBehavior'),
          selectProps: {
            options: [
              { label: t('settings.image.Digest'), value: 'digest' },
              { label: t('settings.image.Tag'), value: 'tag' },
              { label: t('settings.image.None'), value: 'none' },
            ],
          },
          defaultValue: defaultConfigurationsSettings.image_pulling_behavior,
          value: options.image_pulling_behavior,
          onChange: (value) =>
            setImagePullingBehavior(value as ImagePullingBehavior),
        },
        {
          type: 'custom',
          title: t('settings.OverlayNetwork'),
          description: t('settings.OverlayNetworkConfiguration'),
          children: (
            <Button
              icon={<Settings size="1em" />}
              label={t('settings.Config')}
              onClick={toggleOverlayNetworkModal}
            />
          ),
          showResetButton: false,
        },
        {
          type: 'custom',
          title: t('settings.Scheduler'),
          description: t('settings.SchedulerConfiguration'),
          children: (
            <Button
              icon={<Settings size="1em" />}
              label={t('settings.Config')}
              onClick={() => setIsOpenSchedulerModal(true)}
            />
          ),
          showResetButton: false,
        },
      ],
    },
    {
      'data-testid': 'settings-plugins',
      title: t('settings.Plugins'),
      description: (
        <Banner title={t('settings.NoteAboutFixedSetup')} status="info" />
      ),
      settingItems: [
        {
          type: 'checkbox',
          title: t('settings.OpenSourceCudaGPUSupport'),
          description: (
            <>
              {t('settings.DescCudaGPUSupport')}{' '}
              {options.cuda_fgpu && (
                <>
                  <br />
                  {t('settings.CUDAGPUdisabledByFGPUsupport')}
                </>
              )}
            </>
          ),
          value: options.cuda_gpu,
          defaultValue: defaultConfigurationsSettings.cuda_gpu,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.ROCMGPUSupport'),
          description: t('settings.DescRocmGPUSupport'),
          value: options.rocm_gpu,
          defaultValue: defaultConfigurationsSettings.rocm_gpu,
          checkboxProps: {
            disabled: true,
          },
        },
      ],
    },
    {
      'data-testid': 'settings-enterprise',
      title: t('settings.EnterpriseFeatures'),
      description: (
        <Banner title={t('settings.NoteAboutFixedSetup')} status="info" />
      ),
      settingItems: [
        {
          type: 'checkbox',
          title: t('settings.FractionalGPU'),
          description: (
            <>
              {t('settings.DescFractionalGPU')}
              <br />
              {t('settings.RequireFGPUPlugin')}
            </>
          ),
          value: options.cuda_fgpu,
          defaultValue: defaultConfigurationsSettings.cuda_fgpu,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.TPU'),
          description: (
            <>
              {t('settings.DescTPU')}
              <br />
              {t('settings.RequireTPUPlugin')}
            </>
          ),
          value: options.tpu,
          defaultValue: defaultConfigurationsSettings.tpu,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.IPUSupport'),
          description: (
            <>
              {t('settings.DescIPUSupport')}
              <br />
              {t('settings.RequireTPUPlugin')}
            </>
          ),
          value: options.ipu,
          defaultValue: defaultConfigurationsSettings.ipu,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.ATOMSupport'),
          description: (
            <>
              {t('settings.DescATOMSupport')}
              <br />
              {t('settings.RequireATOMPlugin')}
            </>
          ),
          value: options.atom,
          defaultValue: defaultConfigurationsSettings.atom,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.ATOMPlusSupport'),
          description: (
            <>
              {t('settings.DescATOMPlusSupport')}
              <br />
              {t('settings.RequireATOMPlusPlugin')}
            </>
          ),
          value: options.atom_plus,
          defaultValue: defaultConfigurationsSettings.atom_plus,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.ATOMMaxSupport'),
          description: (
            <>
              {t('settings.DescATOMMaxSupport')}
              <br />
              {t('settings.RequireATOMMaxPlugin')}
            </>
          ),
          value: options.atom_max,
          defaultValue: defaultConfigurationsSettings.atom_max,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.Gaudi2Support'),
          description: (
            <>
              {t('settings.DescGaudi2Support')}
              <br />
              {t('settings.RequireGaudi2Plugin')}
            </>
          ),
          value: options.gaudi2,
          defaultValue: defaultConfigurationsSettings.gaudi2,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.WarboySupport'),
          description: (
            <>
              {t('settings.DescWarboySupport')}
              <br />
              {t('settings.RequireWarboyPlugin')}
            </>
          ),
          value: options.warboy,
          defaultValue: defaultConfigurationsSettings.warboy,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.RNGDSupport'),
          description: (
            <>
              {t('settings.DescRNGDSupport')}
              <br />
              {t('settings.RequireRNGDPlugin')}
            </>
          ),
          value: options.rngd,
          defaultValue: defaultConfigurationsSettings.rngd,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.HyperaccelLPUSupport'),
          description: (
            <>
              {t('settings.DescHyperaccelLPUSupport')}
              <br />
              {t('settings.RequireHyperaccelLPUPlugin')}
            </>
          ),
          value: options.hyperaccel_lpu,
          defaultValue: defaultConfigurationsSettings.hyperaccel_lpu,
          checkboxProps: {
            disabled: true,
          },
        },
      ],
    },
  ];

  return (
    <>
      <SettingList
        settingGroups={settingGroupList}
        showSearchBar
        showChangedOptionFilter
      />
      <OverlayNetworkSettingModal
        onRequestClose={toggleOverlayNetworkModal}
        open={isOpenOverlayNetworkModal}
      />
      <BAIUnmountAfterClose>
        <SchedulerSettingModal
          onRequestClose={() => setIsOpenSchedulerModal(false)}
          open={isOpenSchedulerModal}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default ConfigurationsSettingList;
