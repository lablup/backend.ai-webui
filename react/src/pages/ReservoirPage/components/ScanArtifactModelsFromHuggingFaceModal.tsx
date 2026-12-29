/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ScanArtifactModelsFromHuggingFaceModalMutation } from '../../../__generated__/ScanArtifactModelsFromHuggingFaceModalMutation.graphql';
import { ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$key } from '../../../__generated__/ScanArtifactModelsFromHuggingFaceModalRegistriesFragment.graphql';
import { App } from '../../../app-shim';
import { Form, type FormInstance } from '../../../form-engine';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAIText,
  useBAILogger,
  BAITextInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

export interface ScanArtifactModelsFromHuggingFaceModalProps extends BAIModalProps {
  registriesFrgmt: ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$key;
  /** Called once the scan is requested. `scan.id` is the Relay id of the scan. */
  onRequestClose?: (
    e: React.MouseEvent<HTMLElement>,
    scan: { id: string; modelId: string },
  ) => void;
}

type ScanArtifactModelsFromHuggingFaceModalInput = {
  registryId?: string;
  modelId: string;
  revision?: string;
};

const ScanArtifactModelsFromHuggingFaceModal = ({
  registriesFrgmt,
  onRequestClose,
  ...modalProps
}: ScanArtifactModelsFromHuggingFaceModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const { logger } = useBAILogger();
  const formRef =
    useRef<FormInstance<ScanArtifactModelsFromHuggingFaceModalInput>>(null);
  const { message } = App.useApp();

  const registries =
    useFragment<ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$key>(
      graphql`
        fragment ScanArtifactModelsFromHuggingFaceModalRegistriesFragment on ArtifactRegistry
        @relay(plural: true) {
          id
          entityId
          name
        }
      `,
      registriesFrgmt,
    );

  const [scanArtifactModels, isInflightScanArtifactModels] =
    useMutation<ScanArtifactModelsFromHuggingFaceModalMutation>(graphql`
      mutation ScanArtifactModelsFromHuggingFaceModalMutation(
        $registryId: UUID!
        $input: ScanArtifactRegistryInput!
      ) {
        scanArtifactRegistry(id: $registryId, input: $input) {
          id
          state
        }
      }
    `);

  return (
    <>
      <BAIModal
        title={t('scanArtifactModelsFromHuggingFaceModal.ScanFromHuggingFace')}
        okText={t('scanArtifactModelsFromHuggingFaceModal.Scan')}
        centered
        cancelText={t('button.Close')}
        {...modalProps}
        okButtonProps={{
          loading: isInflightScanArtifactModels,
          disabled: isInflightScanArtifactModels,
        }}
        onOk={(e) => {
          formRef.current
            ?.validateFields()
            .then((values) => {
              scanArtifactModels({
                variables: {
                  registryId: values.registryId ?? '',
                  input: {
                    models: [
                      {
                        modelId: values.modelId,
                        revision: values.revision ?? null,
                      },
                    ],
                  },
                },
                onCompleted: (res, errors) => {
                  if (errors && errors.length > 0) {
                    errors.forEach((err) =>
                      message.error(
                        err.message ??
                          t(
                            'scanArtifactModelsFromHuggingFaceModal.FailedToScanModelFromHuggingFace',
                          ),
                      ),
                    );
                    return;
                  }
                  message.success(
                    t(
                      'scanArtifactModelsFromHuggingFaceModal.SuccessfullyScannedModel',
                    ),
                  );
                  onRequestClose?.(e, {
                    id: res.scanArtifactRegistry.id,
                    modelId: values.modelId,
                  });
                },
                onError: (error) => {
                  message.error(
                    getErrorMessage(
                      error,
                      t(
                        'scanArtifactModelsFromHuggingFaceModal.FailedToScanModelFromHuggingFace',
                      ),
                    ),
                  );
                },
              });
            })
            .catch((err) => {
              logger.error(err);
            });
        }}
        afterClose={() => {
          formRef.current?.resetFields();
        }}
      >
        <Form
          ref={formRef}
          layout="vertical"
          preserve={false}
          initialValues={{ registryId: registries[0]?.entityId }}
        >
          <BAIFlex direction="column" align="stretch">
            <BAIText style={{ marginBottom: token('--spacing-5') }}>
              {t('scanArtifactModelsFromHuggingFaceModal.ModalDescription')}
            </BAIText>
            <Form.Item
              label={t('reservoirPage.Registry')}
              name="registryId"
              required
              rules={[{ required: true }]}
            >
              <BAISelect
                aria-label={t('reservoirPage.Registry')}
                options={registries.map((registry) => ({
                  label: registry.name,
                  value: registry.entityId,
                }))}
              />
            </Form.Item>
            <Form.Item
              label={t('scanArtifactModelsFromHuggingFaceModal.ModelID')}
              name="modelId"
              required
              rules={[{ required: true }]}
            >
              <BAITextInput
                aria-label={t('scanArtifactModelsFromHuggingFaceModal.ModelID')}
                placeholder={t(
                  'scanArtifactModelsFromHuggingFaceModal.EnterAModelID',
                )}
              />
            </Form.Item>
            <Form.Item
              label={t('scanArtifactModelsFromHuggingFaceModal.Version')}
              name="revision"
            >
              <BAITextInput
                aria-label={t('scanArtifactModelsFromHuggingFaceModal.Version')}
                placeholder={t(
                  'scanArtifactModelsFromHuggingFaceModal.EnterAVersion',
                )}
              />
            </Form.Item>
          </BAIFlex>
        </Form>
      </BAIModal>
    </>
  );
};

export default ScanArtifactModelsFromHuggingFaceModal;
