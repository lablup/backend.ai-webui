/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import SettingList, { SettingGroup } from '../../../components/SettingList';
import { useResourceSlots } from '../../../hooks/backendai';
import SchedulerSettingModal from './SchedulerSettingModal';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIUnmountAfterClose,
  useToggle,
  type KnownAcceleratorResourceSlotName,
} from 'backend.ai-ui';
import { Settings } from 'lucide-react';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

const ConfigurationsSettingList = () => {
  'use memo';
  const { t } = useTranslation();
  const [isOpenSchedulerModal, { toggle: toggleSchedulerModal }] =
    useToggle(false);

  // The read suspends, and a failed one throws to the tab's BAIErrorBoundary (ADR 0049).
  const [resourceSlots] = useResourceSlots();
  const isInstalled = (slotName: KnownAcceleratorResourceSlotName) =>
    slotName in resourceSlots;

  const settingGroupList: SettingGroup[] = [
    {
      'data-testid': 'settings-general',
      title: t('settings.General'),
      settingItems: [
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
      <BAIUnmountAfterClose>
        <Suspense fallback={null}>
          <SchedulerSettingModal
            onRequestClose={toggleSchedulerModal}
            open={isOpenSchedulerModal}
          />
        </Suspense>
      </BAIUnmountAfterClose>
    </>
  );
};

export default ConfigurationsSettingList;
