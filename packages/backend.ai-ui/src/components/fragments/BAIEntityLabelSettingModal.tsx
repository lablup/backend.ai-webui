import { BAIEntityLabelSettingModalFragment$key } from '../../__generated__/BAIEntityLabelSettingModalFragment.graphql';
import { BAIEntityLabelSettingModalPurgeMutation } from '../../__generated__/BAIEntityLabelSettingModalPurgeMutation.graphql';
import { BAIEntityLabelSettingModalSetMutation } from '../../__generated__/BAIEntityLabelSettingModalSetMutation.graphql';
import { App } from '../../app-shim';
import { Form, type FormInstance } from '../../form-engine';
import {
  PARTIAL_BULK_ITEM_LIMIT,
  usePartialBulkFailures,
} from '../../helper/usePartialBulkFailures';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import type { BAILabelableEntityType } from '../../hooks/useLabelableEntityTypes';
import BAIBulkErrorModal from '../BAIBulkErrorModal';
import BAIDynamicList from '../BAIDynamicList';
import BAIFlex from '../BAIFlex';
import BAIModal, { type BAIModalProps } from '../BAIModal';
import BAITextInput from '../BAITextInput';
import BAIUnmountAfterClose from '../BAIUnmountAfterClose';
import { formatEntityLabel } from './BAIEntityLabelTokens';
import { Text } from '@lablup/ui-common/Text';
import { useRef, useState } from 'react';
import { graphql, useFragment, useMutation } from 'react-relay';

const LABEL_MAX_LENGTH = 255;

export interface BAIEntityLabelSettingModalTarget {
  /** The entity's UUID, not its Relay global id. */
  entityId: string;
  /** Shown in the failure list; falls back to `entityId`. */
  name?: string;
}

export interface BAIEntityLabelSettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel' | 'title' | 'children'
> {
  entityType: BAILabelableEntityType;
  targets: ReadonlyArray<BAIEntityLabelSettingModalTarget>;
  /** `edit` replaces one target's labels; `add` puts labels on every target. */
  mode?: 'edit' | 'add';
  /** The labels the target carries now, for `edit`. */
  entityLabelsFrgmt?: BAIEntityLabelSettingModalFragment$key | null;
  /** `success` is true when any label may have changed. */
  onRequestClose: (success: boolean) => void;
}

interface LabelFormValues {
  labels: Array<{ key?: string; value?: string } | undefined>;
}

export type EntityLabelChange = {
  target: BAIEntityLabelSettingModalTarget;
  key: string;
  value: string;
} & ({ kind: 'upsert' } | { kind: 'purge'; labelId: string });

/**
 * The requests a save sends. `edit` compares the rows with `baselineLabels`, the
 * labels the form started from: it upserts only the rows that differ, and purges
 * the removed ones that `currentLabels` still holds. `add` upserts every row on
 * every target and purges nothing.
 */
export const planEntityLabelChanges = ({
  mode,
  targets,
  baselineLabels,
  currentLabels,
  rows,
}: {
  mode: 'edit' | 'add';
  targets: ReadonlyArray<BAIEntityLabelSettingModalTarget>;
  baselineLabels: ReadonlyArray<{
    fieldId: string;
    key: string;
    value: string;
  }>;
  currentLabels: ReadonlyArray<{ fieldId: string }>;
  rows: ReadonlyArray<{ key: string; value: string }>;
}): EntityLabelChange[] => {
  if (mode === 'add') {
    return targets.flatMap((target) =>
      rows.map((row) => ({ kind: 'upsert' as const, target, ...row })),
    );
  }
  const target = targets[0];
  if (!target) return [];
  return [
    ...rows
      .filter(
        (row) =>
          !baselineLabels.some(
            (label) => label.key === row.key && label.value === row.value,
          ),
      )
      .map((row) => ({ kind: 'upsert' as const, target, ...row })),
    ...baselineLabels
      .filter(
        (label) =>
          !rows.some((row) => row.key === label.key) &&
          currentLabels.some((current) => current.fieldId === label.fieldId),
      )
      .map((label) => ({
        kind: 'purge' as const,
        target,
        key: label.key,
        value: label.value,
        labelId: label.fieldId,
      })),
  ];
};

/**
 * Splits changes into requests of at most `limit` items. The changes of one
 * target stay in the same request unless that target alone exceeds `limit`.
 */
export const chunkChangesByTarget = <
  T extends { target: BAIEntityLabelSettingModalTarget },
>(
  changes: ReadonlyArray<T>,
  limit: number,
): T[][] => {
  const byTarget = new Map<string, T[]>();
  changes.forEach((change) => {
    const group = byTarget.get(change.target.entityId) ?? [];
    group.push(change);
    byTarget.set(change.target.entityId, group);
  });
  const chunks: T[][] = [];
  let current: T[] = [];
  byTarget.forEach((group) => {
    if (current.length > 0 && current.length + group.length > limit) {
      chunks.push(current);
      current = [];
    }
    for (let i = 0; i < group.length; i += limit) {
      const part = group.slice(i, i + limit);
      if (current.length > 0 && current.length + part.length > limit) {
        chunks.push(current);
        current = [];
      }
      current.push(...part);
    }
  });
  if (current.length > 0) chunks.push(current);
  return chunks;
};

/** A failed item of either bulk mutation, with the names the failure list shows. */
interface LabelFailure {
  /** Identifies the failed item: `set:<entityId>:<label key>` or `purge:<labelId>`. */
  rowKey: string;
  target: string;
  label: string;
  message: string;
}

const BAIEntityLabelSettingModalContent = ({
  entityType,
  targets,
  mode = 'edit',
  entityLabelsFrgmt,
  onRequestClose,
  ...modalProps
}: BAIEntityLabelSettingModalProps) => {
  'use memo';
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const formRef = useRef<FormInstance<LabelFormValues>>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { failures, report, bulkErrorModalProps } =
    usePartialBulkFailures<LabelFailure>((failure) => failure.rowKey);

  const isBulk = mode === 'add';

  const entityLabels = useFragment(
    graphql`
      fragment BAIEntityLabelSettingModalFragment on EntityLabelPage {
        items {
          fieldId
          key
          value
        }
      }
    `,
    isBulk ? null : entityLabelsFrgmt,
  );
  const currentLabels = entityLabels?.items ?? [];
  // A refetch while the dialog is open must not change what the rows are compared with.
  const [baselineLabels] = useState(() => currentLabels);

  const [commitSet] = useMutation<BAIEntityLabelSettingModalSetMutation>(
    graphql`
      mutation BAIEntityLabelSettingModalSetMutation(
        $input: PartialBulkSetEntityLabelInput!
      ) {
        partialBulkSetEntityLabel(input: $input) {
          successes {
            id
            key
            value
          }
          failed {
            entityId
            key
            message
          }
        }
      }
    `,
  );
  const [commitPurge] = useMutation<BAIEntityLabelSettingModalPurgeMutation>(
    graphql`
      mutation BAIEntityLabelSettingModalPurgeMutation(
        $input: PartialBulkPurgeEntityLabelInput!
      ) {
        partialBulkPurgeEntityLabel(input: $input) {
          successes {
            id
          }
          failed {
            id
            message
          }
        }
      }
    `,
  );

  const setLabels = (changes: ReadonlyArray<EntityLabelChange>) =>
    Promise.all(
      chunkChangesByTarget(changes, PARTIAL_BULK_ITEM_LIMIT).map(
        (chunk) =>
          new Promise<LabelFailure[]>((resolve) => {
            const failAll = (message: string) =>
              resolve(
                chunk.map((change) => ({
                  rowKey: `set:${change.target.entityId}:${change.key}`,
                  target: change.target.name ?? change.target.entityId,
                  label: formatEntityLabel(change),
                  message,
                })),
              );
            commitSet({
              variables: {
                input: {
                  items: chunk.map((change) => ({
                    target: { type: entityType, id: change.target.entityId },
                    key: change.key,
                    value: change.value,
                  })),
                },
              },
              onCompleted: (res, errors) =>
                errors?.length
                  ? failAll(errors[0].message)
                  : resolve(
                      res.partialBulkSetEntityLabel.failed.map((failure) => {
                        const change = chunk.find(
                          (c) =>
                            c.target.entityId === failure.entityId &&
                            c.key === failure.key,
                        );
                        return {
                          rowKey: `set:${failure.entityId}:${failure.key}`,
                          target: change?.target.name ?? failure.entityId,
                          label: change
                            ? formatEntityLabel(change)
                            : failure.key,
                          message: failure.message,
                        };
                      }),
                    ),
              onError: (error) => failAll(error.message),
            });
          }),
      ),
    ).then((lists) => lists.flat());

  const purgeLabels = (
    changes: ReadonlyArray<Extract<EntityLabelChange, { kind: 'purge' }>>,
  ) =>
    Promise.all(
      chunkChangesByTarget(changes, PARTIAL_BULK_ITEM_LIMIT).map(
        (chunk) =>
          new Promise<LabelFailure[]>((resolve) => {
            const failAll = (message: string) =>
              resolve(
                chunk.map((change) => ({
                  rowKey: `purge:${change.labelId}`,
                  target: change.target.name ?? change.target.entityId,
                  label: formatEntityLabel(change),
                  message,
                })),
              );
            commitPurge({
              variables: { input: { ids: chunk.map((c) => c.labelId) } },
              onCompleted: (res, errors) =>
                errors?.length
                  ? failAll(errors[0].message)
                  : resolve(
                      res.partialBulkPurgeEntityLabel.failed.map((failure) => {
                        const change = chunk.find(
                          (c) => c.labelId === failure.id,
                        );
                        return {
                          rowKey: `purge:${failure.id}`,
                          target:
                            change?.target.name ??
                            change?.target.entityId ??
                            failure.id,
                          label: change
                            ? formatEntityLabel(change)
                            : failure.id,
                          message: failure.message,
                        };
                      }),
                    ),
              onError: (error) => failAll(error.message),
            });
          }),
      ),
    ).then((lists) => lists.flat());

  const save = async (values: LabelFormValues) => {
    const changes = planEntityLabelChanges({
      mode,
      targets,
      baselineLabels,
      currentLabels,
      rows: values.labels.flatMap((row) =>
        row?.key ? [{ key: row.key, value: row.value ?? '' }] : [],
      ),
    });
    if (changes.length === 0) {
      onRequestClose(false);
      return;
    }

    setIsSaving(true);
    const failed = (
      await Promise.all([
        setLabels(changes.filter((change) => change.kind === 'upsert')),
        purgeLabels(changes.filter((change) => change.kind === 'purge')),
      ])
    ).flat();
    setIsSaving(false);

    if (!report(failed)) {
      message.success(t('comp:BAIEntityLabelSettingModal.LabelsSaved'));
      onRequestClose(true);
    }
  };

  return (
    <>
      <BAIModal
        title={
          isBulk
            ? t('comp:BAIEntityLabelSettingModal.AddLabelsToItems', {
                count: targets.length,
              })
            : t('comp:BAIEntityLabelSettingModal.EditLabels')
        }
        width={720}
        {...modalProps}
        open={modalProps.open && failures.length === 0}
        okText={t('comp:BAIEntityLabelSettingModal.Save')}
        confirmLoading={isSaving}
        onOk={() => {
          formRef.current
            ?.validateFields()
            .then(save)
            .catch(() => {});
        }}
        onCancel={() => onRequestClose(false)}
      >
        <BAIFlex direction="column" align="stretch" gap="sm">
          {isBulk && (
            <Text color="secondary">
              {t('comp:BAIEntityLabelSettingModal.BulkDescription')}
            </Text>
          )}
          <Form<LabelFormValues>
            ref={formRef}
            layout="vertical"
            autoComplete="off"
            initialValues={{
              // One empty row to start with, so adding the first label is one step.
              labels:
                isBulk || baselineLabels.length === 0
                  ? [{}]
                  : baselineLabels.map(({ key, value }) => ({ key, value })),
            }}
          >
            <Form.List name="labels">
              {(fields, { add, remove }) => (
                <BAIDynamicList
                  items={fields}
                  addButton={{
                    onClick: () => add(),
                    label: t('comp:BAIEntityLabelSettingModal.AddLabel'),
                  }}
                  onRemove={(field) => remove(field.name)}
                  columns={[
                    {
                      key: 'key',
                      header: t('comp:BAIEntityLabelSettingModal.Key'),
                      render: ({ key: _key, name, ...restField }, index) => (
                        <Form.Item
                          {...restField}
                          name={[name, 'key']}
                          style={{ marginBottom: 0 }}
                          rules={[
                            {
                              required: true,
                              message: t(
                                'comp:BAIEntityLabelSettingModal.KeyRequired',
                              ),
                            },
                            {
                              max: LABEL_MAX_LENGTH,
                              message: t(
                                'comp:BAIEntityLabelSettingModal.TooLong',
                                { max: LABEL_MAX_LENGTH },
                              ),
                            },
                            ({ getFieldValue }) => ({
                              validator(_rule, labelKey) {
                                const keys = (
                                  getFieldValue(
                                    'labels',
                                  ) as LabelFormValues['labels']
                                ).map((row) => row?.key);
                                return labelKey &&
                                  keys.filter((k) => k === labelKey).length > 1
                                  ? Promise.reject(
                                      t(
                                        'comp:BAIEntityLabelSettingModal.KeyMustBeUnique',
                                      ),
                                    )
                                  : Promise.resolve();
                              },
                            }),
                          ]}
                          validateTrigger={['onChange', 'onBlur']}
                        >
                          <BAITextInput
                            aria-label={`${t('comp:BAIEntityLabelSettingModal.Key')} ${index + 1}`}
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      key: 'value',
                      header: t('comp:BAIEntityLabelSettingModal.Value'),
                      render: ({ key: _key, name, ...restField }, index) => (
                        <Form.Item
                          {...restField}
                          name={[name, 'value']}
                          style={{ marginBottom: 0 }}
                          rules={[
                            {
                              required: true,
                              message: t(
                                'comp:BAIEntityLabelSettingModal.ValueRequired',
                              ),
                            },
                            {
                              max: LABEL_MAX_LENGTH,
                              message: t(
                                'comp:BAIEntityLabelSettingModal.TooLong',
                                { max: LABEL_MAX_LENGTH },
                              ),
                            },
                          ]}
                          validateTrigger={['onChange', 'onBlur']}
                        >
                          <BAITextInput
                            aria-label={`${t('comp:BAIEntityLabelSettingModal.Value')} ${index + 1}`}
                          />
                        </Form.Item>
                      ),
                    },
                  ]}
                />
              )}
            </Form.List>
          </Form>
        </BAIFlex>
      </BAIModal>
      <BAIBulkErrorModal<LabelFailure>
        {...bulkErrorModalProps}
        title={t('comp:BAIEntityLabelSettingModal.SomeLabelsFailed', {
          count: failures.length,
        })}
        columns={[
          {
            key: 'target',
            dataIndex: 'target',
            title: t('comp:BAIEntityLabelSettingModal.Target'),
          },
          {
            key: 'label',
            dataIndex: 'label',
            title: t('comp:BAIEntityLabelSettingModal.Label'),
          },
          {
            key: 'message',
            dataIndex: 'message',
            title: t('comp:BAIEntityLabelSettingModal.Error'),
          },
        ]}
        onRequestClose={() => {
          bulkErrorModalProps.onRequestClose();
          onRequestClose(true);
        }}
      />
    </>
  );
};

const BAIEntityLabelSettingModal = (props: BAIEntityLabelSettingModalProps) => (
  <BAIUnmountAfterClose>
    <BAIEntityLabelSettingModalContent {...props} />
  </BAIUnmountAfterClose>
);

export default BAIEntityLabelSettingModal;
