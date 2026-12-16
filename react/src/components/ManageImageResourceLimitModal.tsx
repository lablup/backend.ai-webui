/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ManageImageResourceLimitModalMutation } from '../__generated__/ManageImageResourceLimitModalMutation.graphql';
import { ManageImageResourceLimitModal_image$key } from '../__generated__/ManageImageResourceLimitModal_image.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import { compareNumberWithUnits } from '../helper';
import { useResourceSlotsDetails } from '../hooks/backendai';
import BAIFormItem from './BAIFormItem';
import { Banner } from '@lablup/ui-common/Banner';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIDynamicUnitInputNumber,
  BAINumberInput,
  toLocalId,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import {
  chunk,
  forEach,
  fromPairs,
  get,
  includes,
  isEmpty,
  map,
  toString,
  upperCase,
} from 'lodash-es';
import React, { useRef, Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

const DEFAULT_MIN_MEMORY = '1g'; // Default minimum memory value for resource limits
const DEFAULT_MIN_CPU = 1; // Default minimum CPU value for resource limits
const DEFAULT_MIN_OTHER = 0; // Default minimum value for other resource limits (e.g., Accelerators like GPUs)
interface ManageImageResourceLimitModalProps extends BAIModalProps {
  imageFrgmt: ManageImageResourceLimitModal_image$key | null;
  open: boolean;
  onRequestClose: (success: boolean) => void;
}

const ManageImageResourceLimitModal: React.FC<
  ManageImageResourceLimitModalProps
> = ({ imageFrgmt, open, onRequestClose, ...BAIModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance>(null);
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const image = useFragment(
    graphql`
      fragment ManageImageResourceLimitModal_image on ImageNode {
        id
        resource_limits {
          key
          min
          max
        }
      }
    `,
    imageFrgmt,
  );

  const [commitModifyImageInput, isInFlightModifyImageInput] =
    useMutation<ManageImageResourceLimitModalMutation>(graphql`
      mutation ManageImageResourceLimitModalMutation(
        $id: UUID!
        $input: UpdateImageInput!
      ) {
        updateImage(id: $id, input: $input) {
          item {
            id
          }
        }
      }
    `);

  const handleOnClick = async () => {
    const isValid = await formRef.current?.validateFields().catch(() => false);
    if (!isValid) {
      return;
    }
    if (!image) {
      message.error(t('dialog.ErrorOccurred'));
      return;
    }
    const fieldsValue = await formRef.current?.getFieldsValue();
    // `{ <slot>: { min, max } }`, dropping empty bounds as `modify_image` did.
    const resourceLimits = fromPairs(
      Object.entries(fieldsValue)
        .map(([key, value]: [string, any]) => ({
          key,
          min: toString(value),
          max: image.resource_limits?.find((item) => item?.key === key)?.max,
        }))
        .filter((item) => !isEmpty(item.min))
        .map(({ key, min, max }) => [
          key,
          isEmpty(max) ? { min } : { min, max },
        ]),
    );

    // Image resource limits are pure DB metadata read by the scheduler at
    // session-enqueue time, so a modification applies to newly created
    // sessions immediately without any image reinstall.
    commitModifyImageInput({
      variables: {
        id: toLocalId(image.id),
        input: { resourceLimits },
      },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          forEach(errors, (error) => message.error(error.message));
        } else {
          message.success(t('environment.DescImageResourceModified'));
          onRequestClose(true);
        }
      },
      onError: (error) => {
        message.error(getErrorMessage(error, t('dialog.ErrorOccurred')));
      },
    });
  };

  return (
    <BAIModal
      open={open}
      maskClosable={false}
      onOk={handleOnClick}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isInFlightModifyImageInput}
      centered
      // 520px default overflows the 2-column NumberInput grid (min-content
      // ~513px) and forces a horizontal scrollbar (FR-3887).
      width={640}
      title={t('environment.ModifyMinimumImageResourceLimit')}
      okText={t('button.Save')}
      {...BAIModalProps}
    >
      {/* antd Alert type="info" -> Astryx Banner status="info"; `showIcon`
          dropped (Banner shows its icon by default). Margin becomes the
          BAIFlex column gap. */}
      <BAIFlex direction="column" align="stretch" gap="md">
        <Banner
          role="status"
          status="info"
          title={t('environment.ResourceLimitAppliesToNewSessionsOnly')}
        />
        <Form
          ref={formRef}
          layout="vertical"
          initialValues={fromPairs(
            map(image?.resource_limits ?? [], (item) => [item?.key, item?.min]),
          )}
        >
          {/* ADR 0020 R2: a fixed two-column split. */}
          <Grid columns={2} columnGap={6} rowGap={4} align="start">
            {map(
              chunk(image?.resource_limits ?? [], 2),
              (resourceLimitChunk, index) => (
                <Fragment key={index}>
                  {map(resourceLimitChunk, (resourceLimit) => {
                    const key = get(resourceLimit, 'key', '');

                    if (!key) {
                      return null;
                    }

                    return (
                      <BAIFormItem
                        key={key}
                        label={
                          get(mergedResourceSlots, key)?.description ||
                          upperCase(key)
                        }
                        name={key}
                        rules={[
                          // Minimum resource values are assumed as 1 CPU core and 1 GiB memory.
                          // Accelerators (e.g., GPUs) have no minimum requirement and can be set arbitrarily.
                          // To preserve the key, the UI marks this field as required to prevent users from submitting an empty value.
                          {
                            required: true,
                          },
                          {
                            validator: (_, value) => {
                              if (
                                key === 'mem' &&
                                value &&
                                compareNumberWithUnits(
                                  value,
                                  DEFAULT_MIN_MEMORY,
                                ) < 0
                              ) {
                                return Promise.reject(
                                  new Error(
                                    t('environment.ErrorMinimumValue', {
                                      value: DEFAULT_MIN_MEMORY,
                                      key: mergedResourceSlots?.[key]
                                        ?.description,
                                    }),
                                  ),
                                );
                              }
                              return Promise.resolve();
                            },
                          },
                        ]}
                      >
                        {key === 'mem' ? (
                          <BAIDynamicUnitInputNumber
                            defaultUnit="g"
                            min={DEFAULT_MIN_MEMORY}
                            style={{ width: '100%' }}
                          />
                        ) : (
                          // antd InputNumber `suffix` -> Astryx NumberInput
                          // `units` (MAPPING.md §3.17), via the Form adapter.
                          <BAINumberInput
                            width="100%"
                            aria-label={
                              get(mergedResourceSlots, key)?.description ||
                              upperCase(key)
                            }
                            min={
                              key === 'cpu'
                                ? DEFAULT_MIN_CPU
                                : DEFAULT_MIN_OTHER
                            }
                            step={includes(key, '.shares') ? 0.1 : 1}
                            units={
                              mergedResourceSlots?.[key]?.display_unit || ''
                            }
                          />
                        )}
                      </BAIFormItem>
                    );
                  })}
                </Fragment>
              ),
            )}
          </Grid>
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default ManageImageResourceLimitModal;
