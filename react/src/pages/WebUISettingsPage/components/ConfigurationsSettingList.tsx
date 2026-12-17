/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../app-shim';
import SettingList, { SettingGroup } from '../../../components/SettingList';
import WebUILink from '../../../components/WebUILink';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useResourceSlots } from '../../../hooks/backendai';
import { useSuspenseTanQuery } from '../../../hooks/reactQueryAlias';
import { SETTING_ARRIVAL_PARAM } from '../../../hooks/useSettingArrival';
import OpenIDConnectSettingModal from './OpenIDConnectSettingModal';
import OverlayNetworkSettingModal from './OverlayNetworkSettingModal';
import SchedulerSettingModal from './SchedulerSettingModal';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { useQueryClient } from '@tanstack/react-query';
import {
  BAIUnmountAfterClose,
  useToggle,
  type KnownAcceleratorResourceSlotName,
} from 'backend.ai-ui';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type SchedulerType = 'fifo' | 'lifo' | 'drf' | 'fair-share';
type ImagePullingBehavior = 'digest' | 'tag' | 'none';

const DEFAULT_IMAGE_PULLING_BEHAVIOR: ImagePullingBehavior = 'digest';

// An unset key (`null`) means the manager's default, digest.
const toImagePullingBehavior = (value: string | null): ImagePullingBehavior => {
  if (value === null || value === 'digest') return 'digest';
  return value === 'tag' ? 'tag' : 'none';
};

const ConfigurationsSettingList = () => {
  'use memo';
  const { t } = useTranslation();
  const [isOpenOverlayNetworkModal, { toggle: toggleOverlayNetworkModal }] =
    useToggle(false);
  const [isOpenSchedulerModal, { toggle: toggleSchedulerModal }] =
    useToggle(false);
  const [isOpenOpenIDModal, { toggle: toggleOpenIDModal }] = useToggle(false);

  const baiClient = useSuspendedBackendaiClient();
  const { message } = App.useApp();

  // Both reads suspend, and a failed one throws to the tab's BAIErrorBoundary (ADR 0049).
  const [resourceSlots] = useResourceSlots();
  const isInstalled = (slotName: KnownAcceleratorResourceSlotName) =>
    slotName in resourceSlots;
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

  const setImagePullingBehavior = async (value: ImagePullingBehavior) => {
    if (value === imagePullingBehavior) return;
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
          defaultValue: DEFAULT_IMAGE_PULLING_BEHAVIOR,
          value: imagePullingBehavior,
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
      description: (
        <Banner
          role="status"
          title={t('settings.NoteAboutFixedSetup')}
          status="info"
        />
      ),
      settingItems: [
        {
          type: 'checkbox',
          title: t('settings.OpenSourceCudaGPUSupport'),
          description: (
            <>
              {t('settings.DescCudaGPUSupport')}{' '}
              {isInstalled('cuda.shares') && (
                <>
                  <br />
                  {t('settings.CUDAGPUdisabledByFGPUsupport')}
                </>
              )}
            </>
          ),
          value: isInstalled('cuda.device'),
          defaultValue: false,
          checkboxProps: {
            disabled: true,
          },
        },
        {
          type: 'checkbox',
          title: t('settings.ROCMGPUSupport'),
          description: t('settings.DescRocmGPUSupport'),
          value: isInstalled('rocm.device'),
          defaultValue: false,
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
        <Banner
          role="status"
          title={t('settings.NoteAboutFixedSetup')}
          status="info"
        />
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
          value: isInstalled('cuda.shares'),
          defaultValue: false,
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
          value: isInstalled('tpu.device'),
          defaultValue: false,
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
              {t('settings.RequireIPUPlugin')}
            </>
          ),
          value: isInstalled('ipu.device'),
          defaultValue: false,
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
          value: isInstalled('atom.device'),
          defaultValue: false,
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
          value: isInstalled('atom-plus.device'),
          defaultValue: false,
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
          value: isInstalled('atom-max.device'),
          defaultValue: false,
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
          value: isInstalled('rebel100.device'),
          defaultValue: false,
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
          value: isInstalled('gaudi2.device'),
          defaultValue: false,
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
          value: isInstalled('warboy.device'),
          defaultValue: false,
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
          value: isInstalled('rngd.device'),
          defaultValue: false,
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
          value: isInstalled('hyperaccel-lpu.device'),
          defaultValue: false,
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
          value: isInstalled('tt-n300.device'),
          defaultValue: false,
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
          value: isInstalled('xpu.device'),
          defaultValue: false,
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
          value: isInstalled('xpu.shares'),
          defaultValue: false,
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
          onRequestClose={toggleSchedulerModal}
          open={isOpenSchedulerModal}
        />
      </BAIUnmountAfterClose>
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
