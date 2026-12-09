/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../app-shim';
import { SettingItemProps } from '../../../components/SettingItem';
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
import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type SchedulerType = 'fifo' | 'lifo' | 'drf' | 'fair-share';
export type ImagePullingBehavior = 'digest' | 'tag' | 'none';

const resourcesSlots = {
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
} as const satisfies Record<KnownAcceleratorResourceSlotName, string>;

type AcceleratorSettingKey =
  (typeof resourcesSlots)[keyof typeof resourcesSlots];

type ConfigurationsSetting = Record<AcceleratorSettingKey, boolean> & {
  image_pulling_behavior: ImagePullingBehavior;
};

const defaultConfigurationsSettings: ConfigurationsSetting = {
  image_pulling_behavior: 'digest',
  ...(Object.fromEntries(
    Object.values(resourcesSlots).map((settingKey) => [settingKey, false]),
  ) as Record<AcceleratorSettingKey, boolean>),
};

interface AcceleratorRow<
  K extends AcceleratorSettingKey = AcceleratorSettingKey,
> {
  settingKey: K;
  title: string;
  /** Shown one line each: what the accelerator is, then the plugin it needs. */
  description: Array<string | false>;
}

// Fails tsc with the missing keys when an accelerator slot has no row.
const everyAcceleratorRow = <K extends AcceleratorSettingKey>(
  rows: ReadonlyArray<AcceleratorRow<K>>,
  ..._missing: [Exclude<AcceleratorSettingKey, K>] extends [never]
    ? []
    : [missing: Exclude<AcceleratorSettingKey, K>]
) => rows;

const ConfigurationsSettingList = () => {
  'use memo';
  const { t } = useTranslation();
  const [isOpenOverlayNetworkModal, { toggle: toggleOverlayNetworkModal }] =
    useToggle(false);
  const [isOpenSchedulerModal, { toggle: toggleSchedulerModal }] =
    useToggle(false);
  const [isOpenOpenIDModal, { toggle: toggleOpenIDModal }] = useToggle(false);
  const [options, setOptions] = useState<ConfigurationsSetting>({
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

  // StrictMode runs mount effects twice; load once so a failure is reported once.
  const hasLoadedRef = useRef(false);
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadSettings();
  }, []);

  // Handled here, not by the tab's error boundary: the other groups do not need the slot list.
  // Only the first group's banner is a live region, so one failure is announced once.
  const renderResourceSlotsError = (isLiveRegion: boolean) =>
    resourceSlotsError ? (
      <Banner
        role={isLiveRegion ? 'alert' : undefined}
        status="error"
        title={t('settings.FailedToLoadResourceSlots')}
        description={getErrorMessage(resourceSlotsError)}
        endContent={
          <Button
            label={t('button.Retry')}
            clickAction={() => updateResourceSlots()}
          />
        }
      />
    ) : undefined;

  const fixedSetupNote = (
    <Banner
      role="status"
      title={t('settings.NoteAboutFixedSetup')}
      status="info"
    />
  );

  const pluginAcceleratorRows = [
    {
      settingKey: 'cuda_gpu',
      title: t('settings.OpenSourceCudaGPUSupport'),
      description: [
        t('settings.DescCudaGPUSupport'),
        options.cuda_fgpu && t('settings.CUDAGPUdisabledByFGPUsupport'),
      ],
    },
    {
      settingKey: 'rocm_gpu',
      title: t('settings.ROCMGPUSupport'),
      description: [
        t('settings.DescRocmGPUSupport'),
        t('settings.RequireROCmPlugin'),
      ],
    },
  ] satisfies AcceleratorRow[];

  const enterpriseAcceleratorRows = [
    {
      settingKey: 'cuda_fgpu',
      title: t('settings.FractionalGPU'),
      description: [
        t('settings.DescFractionalGPU'),
        t('settings.RequireFGPUPlugin'),
      ],
    },
    {
      settingKey: 'tpu',
      title: t('settings.TPU'),
      description: [t('settings.DescTPU'), t('settings.RequireTPUPlugin')],
    },
    {
      settingKey: 'ipu',
      title: t('settings.IPUSupport'),
      description: [
        t('settings.DescIPUSupport'),
        t('settings.RequireIPUPlugin'),
      ],
    },
    {
      settingKey: 'atom',
      title: t('settings.ATOMSupport'),
      description: [
        t('settings.DescATOMSupport'),
        t('settings.RequireATOMPlugin'),
      ],
    },
    {
      settingKey: 'atom_plus',
      title: t('settings.ATOMPlusSupport'),
      description: [
        t('settings.DescATOMPlusSupport'),
        t('settings.RequireATOMPlusPlugin'),
      ],
    },
    {
      settingKey: 'atom_max',
      title: t('settings.ATOMMaxSupport'),
      description: [
        t('settings.DescATOMMaxSupport'),
        t('settings.RequireATOMMaxPlugin'),
      ],
    },
    {
      settingKey: 'rebel100',
      title: t('settings.Rebel100Support'),
      description: [
        t('settings.DescRebel100Support'),
        t('settings.RequireRebel100Plugin'),
      ],
    },
    {
      settingKey: 'gaudi2',
      title: t('settings.Gaudi2Support'),
      description: [
        t('settings.DescGaudi2Support'),
        t('settings.RequireGaudi2Plugin'),
      ],
    },
    {
      settingKey: 'warboy',
      title: t('settings.WarboySupport'),
      description: [
        t('settings.DescWarboySupport'),
        t('settings.RequireWarboyPlugin'),
      ],
    },
    {
      settingKey: 'rngd',
      title: t('settings.RNGDSupport'),
      description: [
        t('settings.DescRNGDSupport'),
        t('settings.RequireRNGDPlugin'),
      ],
    },
    {
      settingKey: 'hyperaccel_lpu',
      title: t('settings.HyperaccelLPUSupport'),
      description: [
        t('settings.DescHyperaccelLPUSupport'),
        t('settings.RequireHyperaccelLPUPlugin'),
      ],
    },
    {
      settingKey: 'tt_n300',
      title: t('settings.TenstorrentN300Support'),
      description: [
        t('settings.DescTenstorrentN300Support'),
        t('settings.RequireTenstorrentN300Plugin'),
      ],
    },
    {
      settingKey: 'xpu_gpu',
      title: t('settings.IntelXPUSupport'),
      description: [
        t('settings.DescIntelXPUSupport'),
        t('settings.RequireIntelXPUPlugin'),
      ],
    },
    {
      settingKey: 'xpu_fgpu',
      title: t('settings.IntelFractionalXPU'),
      description: [
        t('settings.DescIntelFractionalXPU'),
        t('settings.RequireIntelXPUPlugin'),
      ],
    },
  ] satisfies AcceleratorRow[];

  everyAcceleratorRow([...pluginAcceleratorRows, ...enterpriseAcceleratorRows]);

  const toAcceleratorItem = ({
    settingKey,
    title,
    description,
  }: AcceleratorRow): SettingItemProps => ({
    type: 'checkbox',
    title,
    description: (
      <>
        {description.filter(Boolean).map((line, index) => (
          <Fragment key={index}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </>
    ),
    value: options[settingKey],
    defaultValue: defaultConfigurationsSettings[settingKey],
    checkboxProps: {
      disabled: true,
      // Unchecked would read as "not installed" while the slot list failed to load.
      isIndeterminate: !!resourceSlotsError,
    },
  });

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
      settingItems: pluginAcceleratorRows.map(toAcceleratorItem),
    },
    {
      'data-testid': 'settings-enterprise',
      title: t('settings.EnterpriseFeatures'),
      description: fixedSetupNote,
      alert: renderResourceSlotsError(false),
      settingItems: enterpriseAcceleratorRows.map(toAcceleratorItem),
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
