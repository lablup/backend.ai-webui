/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PrometheusQueryPresetEditorModalCreateMutation } from '../__generated__/PrometheusQueryPresetEditorModalCreateMutation.graphql';
import {
  PrometheusQueryPresetEditorModalFragment$data,
  PrometheusQueryPresetEditorModalFragment$key,
} from '../__generated__/PrometheusQueryPresetEditorModalFragment.graphql';
import {
  PrometheusQueryPresetEditorModalUpdateMutation,
  UpdateMetricPresetInput,
} from '../__generated__/PrometheusQueryPresetEditorModalUpdateMutation.graphql';
import { App } from '../app-shim';
import { Form } from '../form-engine';
import { useCurrentUserRole } from '../hooks/backendai';
import PrometheusCategorySelect from './PrometheusCategorySelect';
import PrometheusQueryTemplatePreview from './PrometheusQueryTemplatePreview';
import {
  BAIModal,
  BAIModalProps,
  BAISelect,
  useBAILogger,
  BAITagsInput,
  BAITextArea,
  BAITextInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

export type PrometheusQueryPresetFormValues = {
  name: string;
  description?: string | null;
  categoryId?: string | null;
  metricName: string;
  queryTemplate: string;
  timeWindow?: string | null;
  filterLabels?: Array<string>;
  groupLabels?: Array<string>;
  targetType?: PrometheusQueryPresetEditorModalFragment$data['targetType'];
};

interface PrometheusQueryPresetEditorModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  presetFrgmt?: PrometheusQueryPresetEditorModalFragment$key | null;
  /** Prefills the form in create mode; ignored when `presetFrgmt` is set. */
  initialValues?: Partial<PrometheusQueryPresetFormValues>;
  onRequestClose: (success?: boolean) => void;
}

/**
 * Build the form's initial values.
 * - Create mode: the caller's prefill over empty label lists. A preset
 *   targets sessions unless the prefill says otherwise, since an auto scaling
 *   rule takes only such a preset.
 * - Edit mode: hydrated from the row fragment.
 */
const getInitialValues = (
  preset: PrometheusQueryPresetEditorModalFragment$data | null,
  prefill?: Partial<PrometheusQueryPresetFormValues>,
): Partial<PrometheusQueryPresetFormValues> => {
  if (preset) {
    return {
      name: preset.name,
      description: preset.description ?? undefined,
      categoryId: preset.categoryId ?? undefined,
      metricName: preset.metricName,
      queryTemplate: preset.queryTemplate,
      timeWindow: preset.timeWindow ?? undefined,
      filterLabels: Array.from(preset.filterLabels),
      groupLabels: Array.from(preset.groupLabels),
      targetType: preset.targetType ?? undefined,
    };
  }
  return {
    filterLabels: [],
    groupLabels: [],
    targetType: 'SESSION',
    ...prefill,
  };
};

const PrometheusQueryPresetEditorModal: React.FC<
  PrometheusQueryPresetEditorModalProps
> = ({ presetFrgmt, initialValues, onRequestClose, ...baiModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const currentUserRole = useCurrentUserRole();

  const presetData = useFragment(
    graphql`
      fragment PrometheusQueryPresetEditorModalFragment on MetricPreset {
        entityId
        name
        description
        categoryId
        metricName
        queryTemplate
        timeWindow
        filterLabels
        groupLabels
        targetType
      }
    `,
    presetFrgmt ?? null,
  );
  // `MetricPreset` has no `id`, so Relay keys a list's record by its position and a refetch
  // can put another preset in it: the preset the modal opened with is kept.
  const [preset] = useState(presetData);

  // The parent unmounts this modal on close via `BAIUnmountAfterClose`, so a
  // fresh form instance re-applies `initialValues` on every open — stale values
  // are never carried across reopens (FR-3326).
  const [form] = Form.useForm<PrometheusQueryPresetFormValues>();
  const watchedQueryTemplate = Form.useWatch('queryTemplate', form);
  const watchedTargetType = Form.useWatch('targetType', form);

  const [commitCreateMutation, isInflightCreate] =
    useMutation<PrometheusQueryPresetEditorModalCreateMutation>(graphql`
      mutation PrometheusQueryPresetEditorModalCreateMutation(
        $input: CreateMetricPresetInput!
      ) {
        adminCreateMetricPreset(input: $input) {
          entityId
          name
          description
          rank
          categoryId
          metricName
          queryTemplate
          timeWindow
          filterLabels
          groupLabels
          targetType
        }
      }
    `);

  const [commitUpdateMutation, isInflightUpdate] =
    useMutation<PrometheusQueryPresetEditorModalUpdateMutation>(graphql`
      mutation PrometheusQueryPresetEditorModalUpdateMutation(
        $id: UUID!
        $input: UpdateMetricPresetInput!
      ) {
        updateMetricPreset(id: $id, input: $input) {
          entityId
          name
          description
          rank
          categoryId
          metricName
          queryTemplate
          timeWindow
          filterLabels
          groupLabels
          targetType
          updatedAt
          category {
            entityId
            name
          }
        }
      }
    `);

  const handleOk = () => {
    return form
      .validateFields()
      .then((values) => {
        if (preset) {
          // Edit mode: compute diff and send only changed fields.
          const initial = getInitialValues(preset);

          // Build partial input containing only fields that differ from initial.
          const input: {
            -readonly [
              K in keyof UpdateMetricPresetInput
            ]: UpdateMetricPresetInput[K];
          } = {};

          if (values.name !== initial.name) {
            input.name = values.name;
          }
          if (values.description !== initial.description) {
            input.description = values.description ?? null;
          }
          if (values.categoryId !== initial.categoryId) {
            input.categoryId = values.categoryId ?? null;
          }
          if (values.metricName !== initial.metricName) {
            input.metricName = values.metricName;
          }
          if (values.queryTemplate !== initial.queryTemplate) {
            input.queryTemplate = values.queryTemplate;
          }
          if (values.timeWindow !== initial.timeWindow) {
            input.timeWindow = values.timeWindow ?? null;
          }

          // For label arrays, compare element-by-element. If the user explicitly
          // clears to [], we must send [] (not omit). If unchanged, omit.
          const currentFilterLabels = values.filterLabels ?? [];
          const initialFilterLabels = initial.filterLabels ?? [];
          if (!_.isEqual(currentFilterLabels, initialFilterLabels)) {
            input.filterLabels = currentFilterLabels;
          }
          const currentGroupLabels = values.groupLabels ?? [];
          const initialGroupLabels = initial.groupLabels ?? [];
          if (!_.isEqual(currentGroupLabels, initialGroupLabels)) {
            input.groupLabels = currentGroupLabels;
          }
          // A null `targetType` leaves the value as it is.
          if (values.targetType && values.targetType !== initial.targetType) {
            input.targetType = values.targetType;
          }

          commitUpdateMutation({
            variables: {
              id: preset.entityId,
              input,
            },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                const errorMsgList = _.map(errors, (error) => error.message);
                for (const error of errorMsgList) {
                  message.error(error);
                }
                // Keep modal open so the user can correct the input and retry
                return;
              }
              message.success(t('prometheusQueryPreset.SuccessfullyUpdated'));
              onRequestClose(true);
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
              // Keep modal open so the user can correct the input and retry
            },
          });
          return;
        }

        // CreateMetricPresetInput requires `filterLabels` and `groupLabels`
        // as `[String!]!` — accept empty arrays when the user leaves the tags
        // input untouched.
        commitCreateMutation({
          variables: {
            input: {
              name: values.name,
              description: values.description ?? null,
              categoryId: values.categoryId ?? null,
              metricName: values.metricName,
              queryTemplate: values.queryTemplate,
              timeWindow: values.timeWindow ?? null,
              filterLabels: values.filterLabels ?? [],
              groupLabels: values.groupLabels ?? [],
              targetType: values.targetType ?? null,
            },
          },
          onCompleted: (_res, errors) => {
            if (errors && errors.length > 0) {
              const errorMsgList = _.map(errors, (error) => error.message);
              for (const error of errorMsgList) {
                message.error(error);
              }
              // Keep modal open so the user can correct the input and retry
              return;
            }
            message.success(t('prometheusQueryPreset.SuccessfullyCreated'));
            onRequestClose(true);
          },
          onError: (error) => {
            message.error(getErrorMessage(error));
            // Keep modal open so the user can correct the input and retry
          },
        });
      })
      .catch((err) => {
        logger.error(err);
      });
  };

  const handleCancel = () => {
    onRequestClose(false);
  };

  return (
    <BAIModal
      {...baiModalProps}
      onOk={handleOk}
      onCancel={handleCancel}
      centered
      title={
        preset
          ? t('prometheusQueryPreset.EditPreset')
          : t('prometheusQueryPreset.CreatePreset')
      }
      okText={preset ? t('button.Save') : t('button.Create')}
      confirmLoading={isInflightCreate || isInflightUpdate}
    >
      <Form
        form={form}
        layout="vertical"
        scrollToFirstError
        initialValues={getInitialValues(preset ?? null, initialValues)}
      >
        <Form.Item
          label={t('prometheusQueryPreset.Name')}
          name="name"
          rules={[
            {
              required: true,
              message: t('prometheusQueryPreset.NameRequired'),
            },
          ]}
          extra={t('prometheusQueryPreset.NameMustBeUnique')}
        >
          <BAITextInput aria-label={t('prometheusQueryPreset.Name')} />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.Description')}
          name="description"
        >
          <BAITextArea
            aria-label={t('prometheusQueryPreset.Description')}
            rows={2}
          />
        </Form.Item>

        <Suspense
          fallback={
            <Form.Item label={t('prometheusQueryPreset.Category')}>
              <BAISelect loading disabled />
            </Form.Item>
          }
        >
          <Form.Item
            label={t('prometheusQueryPreset.Category')}
            name="categoryId"
          >
            <PrometheusCategorySelect />
          </Form.Item>
        </Suspense>

        <Form.Item
          label={t('prometheusQueryPreset.MetricName')}
          name="metricName"
          rules={[
            {
              required: true,
              message: t('prometheusQueryPreset.MetricNameRequired'),
            },
          ]}
        >
          <BAITextInput aria-label={t('prometheusQueryPreset.MetricName')} />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.QueryTemplate')}
          name="queryTemplate"
          rules={[
            {
              required: true,
              message: t('prometheusQueryPreset.QueryTemplateRequired'),
            },
          ]}
          extra={
            currentUserRole === 'superadmin' ? (
              <PrometheusQueryTemplatePreview
                isNodeMetric={
                  (watchedTargetType ??
                    preset?.targetType ??
                    initialValues?.targetType) === 'AGENT'
                }
                queryTemplate={
                  // `Form.useWatch` is `undefined` on the first render; the
                  // known template lets the preview fetch without waiting a tick.
                  watchedQueryTemplate ??
                  preset?.queryTemplate ??
                  initialValues?.queryTemplate ??
                  ''
                }
              />
            ) : undefined
          }
        >
          <BAITextArea
            aria-label={t('prometheusQueryPreset.QueryTemplate')}
            rows={4}
          />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.TimeWindow')}
          name="timeWindow"
        >
          <BAITextInput
            aria-label={t('prometheusQueryPreset.TimeWindow')}
            placeholder="5m"
          />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.TargetType')}
          name="targetType"
          tooltip={t('prometheusQueryPreset.TargetTypeTooltip')}
        >
          <BAISelect
            aria-label={t('prometheusQueryPreset.TargetType')}
            allowClear={!preset}
            options={[
              {
                label: t('prometheusQueryPreset.TargetTypeSession'),
                value: 'SESSION',
              },
              {
                label: t('prometheusQueryPreset.TargetTypeAgent'),
                value: 'AGENT',
              },
            ]}
          />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.FilterLabels')}
          name="filterLabels"
        >
          <BAITagsInput
            tokenSeparators={[',', ' ']}
            aria-label={t('prometheusQueryPreset.FilterLabels')}
          />
        </Form.Item>

        <Form.Item
          label={t('prometheusQueryPreset.GroupLabels')}
          name="groupLabels"
        >
          <BAITagsInput
            tokenSeparators={[',', ' ']}
            aria-label={t('prometheusQueryPreset.GroupLabels')}
          />
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default PrometheusQueryPresetEditorModal;
