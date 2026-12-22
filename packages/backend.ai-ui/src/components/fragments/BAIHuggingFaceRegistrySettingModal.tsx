import { BAIHuggingFaceRegistrySettingModalFragment$key } from '../../__generated__/BAIHuggingFaceRegistrySettingModalFragment.graphql';
import { BAIHuggingFaceRegistrySettingModalMutation } from '../../__generated__/BAIHuggingFaceRegistrySettingModalMutation.graphql';
import { App } from '../../app-shim';
import { Form, FormInstance } from '../../form-engine';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIModal, { BAIModalProps } from '../BAIModal';
import BAITextInput from '../BAITextInput';
import { InputGroup } from '@lablup/ui-common/InputGroup';
import { Link } from '@lablup/ui-common/Link';
import { useRef, useState } from 'react';
import { graphql, useFragment, useMutation } from 'react-relay';

export type BAIHuggingFaceRegistrySettingModalFragmentKey =
  BAIHuggingFaceRegistrySettingModalFragment$key;

export interface BAIHuggingFaceRegistrySettingModalProps extends BAIModalProps {
  huggingFaceRegistryFrgmt?: BAIHuggingFaceRegistrySettingModalFragmentKey | null;
}

interface FormValues {
  token: string;
}

const BAIHuggingFaceRegistrySettingModal: React.FC<
  BAIHuggingFaceRegistrySettingModalProps
> = ({ huggingFaceRegistryFrgmt = null, onOk, ...modalProps }) => {
  'use memo';
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const formRef = useRef<FormInstance<FormValues>>(null);
  const [isEditing, setIsEditing] = useState(false);

  const huggingFaceRegistry = useFragment(
    graphql`
      fragment BAIHuggingFaceRegistrySettingModalFragment on HuggingFaceRegistry {
        id
        entityId
        token
      }
    `,
    huggingFaceRegistryFrgmt,
  );

  const [commitUpdateRegistry, isInflightUpdate] =
    useMutation<BAIHuggingFaceRegistrySettingModalMutation>(graphql`
      mutation BAIHuggingFaceRegistrySettingModalMutation(
        $input: UpdateHuggingFaceRegistryInput!
      ) {
        updateHuggingfaceRegistry(input: $input) {
          huggingfaceRegistry {
            id
            token
          }
        }
      }
    `);

  const hasExistingToken = !!huggingFaceRegistry?.token;

  const handleOk = (e: React.MouseEvent<HTMLButtonElement>) => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        if (!huggingFaceRegistry) return;
        commitUpdateRegistry({
          variables: {
            input: {
              id: huggingFaceRegistry.entityId,
              token: values.token || null,
            },
          },
          onCompleted: () => {
            message.success(
              t(
                'comp:BAIHuggingFaceRegistrySettingModal.TokenUpdatedSuccessfully',
              ),
            );
            setIsEditing(false);
            onOk?.(e);
          },
          onError: (error) => {
            message.error(error.message);
          },
        });
      })
      .catch(() => {
        // validation error
      });
  };

  return (
    <BAIModal
      title={t('comp:BAIHuggingFaceRegistrySettingModal.HuggingFaceSettings')}
      confirmLoading={isInflightUpdate}
      onOk={handleOk}
      afterClose={() => {
        formRef.current?.resetFields();
        setIsEditing(false);
      }}
      {...modalProps}
    >
      <Form ref={formRef} layout="vertical" preserve={false}>
        <Form.Item
          name="token"
          label={t('comp:BAIHuggingFaceRegistrySettingModal.Token')}
        >
          {hasExistingToken && !isEditing ? (
            <InputGroup
              label={t('comp:BAIHuggingFaceRegistrySettingModal.Token')}
              isLabelHidden
            >
              <BAITextInput
                aria-label={t('comp:BAIHuggingFaceRegistrySettingModal.Token')}
                type="password"
                value="••••••••••••"
                disabled
              />
              <Link onClick={() => setIsEditing(true)}>
                {t('general.button.Edit')}
              </Link>
            </InputGroup>
          ) : (
            <BAITextInput
              aria-label={t('comp:BAIHuggingFaceRegistrySettingModal.Token')}
              type="password"
              placeholder={t(
                'comp:BAIHuggingFaceRegistrySettingModal.EnterToken',
              )}
              hasAutoFocus
            />
          )}
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default BAIHuggingFaceRegistrySettingModal;
