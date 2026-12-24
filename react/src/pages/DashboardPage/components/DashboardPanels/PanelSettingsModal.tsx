/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIFormItem from '../../../../components/BAIFormItem';
import { useDashboardResourceGroups } from '../../../../components/DashboardPanels/DashboardResourceGroups';
import PanelRangeSelect from '../../../../components/DashboardPanels/PanelRangeSelect';
import {
  DEFAULT_RANGE,
  hasSetting,
  maxRangeDaysOf,
} from '../../../../components/DashboardPanels/panelSettings';
import type {
  PanelDefinition,
  PanelSettings,
} from '../../../../components/DashboardPanels/types';
import { Form } from '../../../../form-engine';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIModal,
  BAIScopedResourceGroupSelect,
  BAISelect,
  useDateISOState,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

interface SettingsFormValues {
  resourceGroup?: string | null;
  range?: string;
}

interface PanelSettingsModalProps {
  open: boolean;
  /** The card's title, shown in the modal title. */
  title: string;
  definition: Pick<PanelDefinition, 'settings' | 'kind' | 'maxRangeDays'>;
  settings?: PanelSettings;
  /** Returns false when the save was refused; the modal then stays open. */
  onSubmit: (settings: PanelSettings | undefined) => boolean;
  onRequestClose: () => void;
  afterClose?: () => void;
}

/** Edits one card's own settings (resource group, time range) in edit mode. */
const PanelSettingsModal: React.FC<PanelSettingsModalProps> = ({
  open,
  title,
  definition,
  settings,
  onSubmit,
  onRequestClose,
  afterClose,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [form] = Form.useForm<SettingsFormValues>();
  // The page's allowed groups, never the header's (ADR 0027).
  const resourceGroups = useDashboardResourceGroups();
  // The modal mounts per open, so each open fetches the picker's list again.
  const [resourceGroupFetchKey] = useDateISOState();
  // A custom panel reads every resource group by default; a built-in card the page's default group.
  const resourceGroupDefault =
    definition.kind === 'preset'
      ? t('dashboard.settings.AllResourceGroups')
      : (resourceGroups?.defaultResourceGroup ?? undefined);
  const resourceGroupsExtra = resourceGroupDefault
    ? t('dashboard.settings.ResourceGroupsDescription', {
        default: resourceGroupDefault,
      })
    : undefined;

  return (
    <BAIModal
      open={open}
      title={t('dashboard.settings.DefaultSettingsOf', { name: title })}
      okText={t('button.Save')}
      onCancel={onRequestClose}
      afterClose={afterClose}
      onOk={async () => {
        const values = await form.validateFields().catch(() => undefined);
        if (!values) return;
        const { resourceGroup, range = DEFAULT_RANGE } = values;
        const next: PanelSettings = {
          ...(hasSetting(definition, 'resourceGroup') && resourceGroup
            ? { resourceGroups: [resourceGroup] }
            : {}),
          ...(hasSetting(definition, 'range') && range !== DEFAULT_RANGE
            ? { range }
            : {}),
        };
        if (onSubmit(_.isEmpty(next) ? undefined : next)) onRequestClose();
      }}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <Text type="supporting">
          {t('dashboard.settings.DefaultSettingsHelp')}
        </Text>
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={{
            resourceGroup: settings?.resourceGroups?.[0] ?? null,
            range: settings?.range ?? DEFAULT_RANGE,
          }}
        >
          {/* The board always mounts the modal under the page's lookup; outside it there is no scope to pick from. */}
          {hasSetting(definition, 'resourceGroup') && resourceGroups ? (
            // No boundary here (ADR 0049): a failed load reaches the page's boundary.
            // Form.Item binds value/onChange to its direct child, so Suspense stays outside it.
            <Suspense
              fallback={
                <BAIFormItem extra={resourceGroupsExtra}>
                  <BAISelect loading disabled />
                </BAIFormItem>
              }
            >
              <BAIFormItem
                name="resourceGroup"
                // The selector renders its own field label.
                extra={resourceGroupsExtra}
              >
                <BAIScopedResourceGroupSelect
                  label={t('dashboard.settings.DefaultResourceGroup')}
                  placeholder={resourceGroupDefault}
                  scope={resourceGroups.scope}
                  filter={resourceGroups.filter}
                  fetchKey={resourceGroupFetchKey}
                  allowClear
                />
              </BAIFormItem>
            </Suspense>
          ) : null}
          {hasSetting(definition, 'range') ? (
            <BAIFormItem
              name="range"
              label={t('dashboard.settings.DefaultTimeRange')}
              rules={[{ required: true }]}
            >
              <PanelRangeSelect
                isCompactLabel
                maxDays={maxRangeDaysOf(definition)}
              />
            </BAIFormItem>
          ) : null}
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default PanelSettingsModal;
