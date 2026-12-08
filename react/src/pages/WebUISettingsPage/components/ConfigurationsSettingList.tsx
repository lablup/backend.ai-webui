/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../app-shim';
import SettingList, { SettingGroup } from '../../../components/SettingList';
import WebUILink from '../../../components/WebUILink';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { SETTING_ARRIVAL_PARAM } from '../../../hooks/useSettingArrival';
import OpenIDConnectSettingModal from './OpenIDConnectSettingModal';
import OverlayNetworkSettingModal from './OverlayNetworkSettingModal';
import SchedulerSettingModal from './SchedulerSettingModal';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIUnmountAfterClose,
  useErrorMessageResolver,
  useToggle,
  type KnownAcceleratorResourceSlotName,
} from 'backend.ai-ui';
import { Settings } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';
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
  rebel100: false,
  gaudi2: false,
  warboy: false,
  rngd: false,
  hyperaccel_lpu: false,
  tt_n300: false,
  xpu_gpu: false,
  xpu_fgpu: false,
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
  rebel100: boolean;
  gaudi2: boolean;
  warboy: boolean;
  rngd: boolean;
  hyperaccel_lpu: boolean;
  tt_n300: boolean;
  xpu_gpu: boolean;
  xpu_fgpu: boolean;
  network: NetworkOptions;
  [key: string]: any;
}

type AcceleratorSettingKey =
  | 'cuda_gpu'
  | 'cuda_fgpu'
  | 'rocm_gpu'
  | 'tpu'
  | 'ipu'
  | 'atom'
  | 'atom_plus'
  | 'atom_max'
  | 'rebel100'
  | 'gaudi2'
  | 'warboy'
  | 'rngd'
  | 'hyperaccel_lpu'
  | 'tt_n300'
  | 'xpu_gpu'
  | 'xpu_fgpu';

const resourcesSlots: Record<
  KnownAcceleratorResourceSlotName,
  AcceleratorSettingKey
> = {
  'cuda.device': 'cuda_gpu',
  'cuda.shares': 'cuda_fgpu',
  'rocm.device': 'rocm_gpu',
  'tpu.device': 'tpu',
  'ipu.device': 'ipu',
  'atom.device': 'atom',
  'atom-plus.device': 'atom_plus',
  'atom-max.device': 'atom_max',
  'rebel100.device': 'rebel100',
  'gaudi2.device': 'gaudi2',
  'warboy.device': 'warboy',
  'rngd.device': 'rngd',
  'hyperaccel-lpu.device': 'hyperaccel_lpu',
  'tt-n300.device': 'tt_n300',
  'xpu.device': 'xpu_gpu',
  'xpu.shares': 'xpu_fgpu',
};

const ConfigurationsSettingList = () => {
  'use memo';
  const { t } = useTranslation();
  const [isOpenOverlayNetworkModal, { toggle: toggleOverlayNetworkModal }] =
    useToggle(false);
  const [isOpenSchedulerModal, { toggle: toggleSchedulerModal }] =
    useToggle(false);
  const [isOpenOpenIDModal, { toggle: toggleOpenIDModal }] = useToggle(false);
  const [options, setOptions] = useState<BAIConfigurationsSetting>({
    ...defaultConfigurationsSettings,
  });
  const [resourceSlotsError, setResourceSlotsError] = useState<unknown>(null);

  const baiClient = useSuspendedBackendaiClient();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();

  const updatePulling = async () => {
    const { result } = await baiClient.setting.get('docker/image/auto_pull');
    if (result === null || result === 'digest') {
      setOptions((prev) => ({ ...prev, image_pulling_behavior: 'digest' }));
    } else if (result === 'tag') {
      setOptions((prev) => ({ ...prev, image_pulling_behavior: 'tag' }));
    } else {
      setOptions((prev) => ({ ...prev, image_pulling_behavior: 'none' }));
    }
  };

  const setImagePullingBehavior = async (value: ImagePullingBehavior) => {
    if (value !== options.image_pulling_behavior) {
      try {
        const { result } = await baiClient.setting.set(
          'docker/image/auto_pull',
          value,
        );
        if (result === 'ok') {
          updatePulling();
          message.success(t('notification.SuccessfullyUpdated'));
        } else {
          message.error(t('settings.FailedToSaveSettings'));
        }
      } catch {
        message.error(t('settings.FailedToSaveSettings'));
      }
    }
  };

  const updateResourceSlots = () =>
    baiClient
      .get_resource_slots()
      .then((response) => {
        setResourceSlotsError(null);
        setOptions((prev) => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(resourcesSlots).map(([slotName, settingKey]) => [
              settingKey,
              slotName in response,
            ]),
          ),
        }));
      })
      .catch((error: unknown) => {
        setResourceSlotsError(error);
      });

  const loadSettings = useEffectEvent(() => {
    updatePulling().catch((error: unknown) => {
      message.error(getErrorMessage(error));
    });
    updateResourceSlots();
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-only settings fetch; setState only runs in the async response callbacks
    loadSettings();
  }, []);

  // Unchecked accelerator rows would read as "not installed" when the slot list failed to load.
  // Only the first group's banner is a live region, so one failure is announced once.
  const renderResourceSlotsError = (isLiveRegion: boolean) =>
    resourceSlotsError ? (
      <Banner
        role={isLiveRegion ? 'alert' : undefined}
        status="error"
        title={t('settings.FailedToLoadResourceSlots')}
        description={getErrorMessage(resourceSlotsError)}
      />
    ) : undefined;

  const fixedSetupNote = (
    <Banner
      role="status"
      title={t('settings.NoteAboutFixedSetup')}
      status="info"
    />
  );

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
              onClick={toggleSchedulerModal}
            />
          ),
          showResetButton: false,
        },
      ],
    },
    {
      'data-testid': 'settings-sso',
      title: t('settings.sso.SingleSignOn'),
      description: (
        <>
          {t('settings.sso.SingleSignOnDesc')}{' '}
          <WebUILink
            to={`/admin/system-settings?tab=settings&${SETTING_ARRIVAL_PARAM}=webuiSettings.SingleSignOnVendors`}
          >
            {t('settings.sso.ShowSignInButton')}
          </WebUILink>
        </>
      ),
      settingItems: [
        {
          type: 'custom',
          title: t('settings.sso.OpenIDConnect'),
          description: t('settings.sso.OpenIDConnectDesc'),
          children: (
            <Button
              icon={<Settings size="1em" />}
              label={t('settings.Config')}
              onClick={toggleOpenIDModal}
            />
          ),
          showResetButton: false,
        },
      ],
    },
    {
      'data-testid': 'settings-plugins',
      title: t('settings.Plugins'),
      description: fixedSetupNote,
      alert: renderResourceSlotsError(true),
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
      description: fixedSetupNote,
      alert: renderResourceSlotsError(false),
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
          title: t('settings.Rebel100Support'),
          description: (
            <>
              {t('settings.DescRebel100Support')}
              <br />
              {t('settings.RequireRebel100Plugin')}
            </>
          ),
          value: options.rebel100,
          defaultValue: defaultConfigurationsSettings.rebel100,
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
        {
          type: 'checkbox',
          title: t('settings.TenstorrentN300Support'),
          description: (
            <>
              {t('settings.DescTenstorrentN300Support')}
              <br />
              {t('settings.RequireTenstorrentN300Plugin')}
            </>
          ),
          value: options.tt_n300,
          defaultValue: defaultConfigurationsSettings.tt_n300,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.IntelXPUSupport'),
          description: (
            <>
              {t('settings.DescIntelXPUSupport')}
              <br />
              {t('settings.RequireIntelXPUPlugin')}
            </>
          ),
          value: options.xpu_gpu,
          defaultValue: defaultConfigurationsSettings.xpu_gpu,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.IntelFractionalXPU'),
          description: (
            <>
              {t('settings.DescIntelFractionalXPU')}
              <br />
              {t('settings.RequireIntelXPUPlugin')}
            </>
          ),
          value: options.xpu_fgpu,
          defaultValue: defaultConfigurationsSettings.xpu_fgpu,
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
      <SchedulerSettingModal
        onRequestClose={toggleSchedulerModal}
        open={isOpenSchedulerModal}
      />
      <BAIUnmountAfterClose>
        <OpenIDConnectSettingModal
          onRequestClose={toggleOpenIDModal}
          open={isOpenOpenIDModal}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default ConfigurationsSettingList;
