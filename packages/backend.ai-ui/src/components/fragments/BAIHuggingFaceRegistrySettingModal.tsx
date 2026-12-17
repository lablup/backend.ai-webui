import { BAIHuggingFaceRegistrySettingModalAttachCredentialMutation } from '../../__generated__/BAIHuggingFaceRegistrySettingModalAttachCredentialMutation.graphql';
import { BAIHuggingFaceRegistrySettingModalCreateCredentialMutation } from '../../__generated__/BAIHuggingFaceRegistrySettingModalCreateCredentialMutation.graphql';
import { BAIHuggingFaceRegistrySettingModalFragment$key } from '../../__generated__/BAIHuggingFaceRegistrySettingModalFragment.graphql';
import { BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation } from '../../__generated__/BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation.graphql';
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
      fragment BAIHuggingFaceRegistrySettingModalFragment on ArtifactRegistry {
        id
        entityId
        name
        credential {
          id
          entityId
          secretFields
        }
      }
    `,
    huggingFaceRegistryFrgmt,
  );

  const [commitCreateCredential, isInflightCreate] =
    useMutation<BAIHuggingFaceRegistrySettingModalCreateCredentialMutation>(
      graphql`
        mutation BAIHuggingFaceRegistrySettingModalCreateCredentialMutation(
          $input: CreateCredentialInput!
        ) {
          createCredential(input: $input) {
            id
            entityId
            secretFields
          }
        }
      `,
    );

  const [commitUpdateCredential, isInflightUpdate] =
    useMutation<BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation>(
      graphql`
        mutation BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation(
          $id: UUID!
          $input: UpdateCredentialInput!
        ) {
          updateCredential(id: $id, input: $input) {
            id
            secretFields
          }
        }
      `,
    );

  const [commitAttachCredential, isInflightAttach] =
    useMutation<BAIHuggingFaceRegistrySettingModalAttachCredentialMutation>(
      graphql`
        mutation BAIHuggingFaceRegistrySettingModalAttachCredentialMutation(
          $id: UUID!
          $input: UpdateArtifactRegistryInput!
        ) {
          updateArtifactRegistry(id: $id, input: $input) {
            id
            credentialId
            credential {
              id
              entityId
              secretFields
            }
          }
        }
      `,
    );

  // The server never returns a secret, only the names of the secret fields it holds.
  const hasExistingToken =
    !!huggingFaceRegistry?.credential?.secretFields.includes('token');

  const handleSuccess = (e: React.MouseEvent<HTMLButtonElement>) => {
    message.success(
      t('comp:BAIHuggingFaceRegistrySettingModal.TokenUpdatedSuccessfully'),
    );
    setIsEditing(false);
    onOk?.(e);
  };

  const handleOk = (e: React.MouseEvent<HTMLButtonElement>) => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        if (!huggingFaceRegistry) return;
        const credential = huggingFaceRegistry.credential;
        if (!values.token) {
          // A stored secret is only replaced, never read or cleared here.
          if (hasExistingToken) onOk?.(e);
          return;
        }
        const onError = (error: Error) => {
          message.error(error.message);
        };
        if (credential) {
          commitUpdateCredential({
            variables: {
              id: credential.entityId,
              input: { secret: { token: values.token } },
            },
            onCompleted: () => handleSuccess(e),
            onError,
          });
          return;
        }
        commitCreateCredential({
          variables: {
            input: {
              name: `${huggingFaceRegistry.name} token`,
              type: 'token',
              secret: { token: values.token },
            },
          },
          onCompleted: (res) => {
            commitAttachCredential({
              variables: {
                id: huggingFaceRegistry.entityId,
                input: { credentialId: res.createCredential.entityId },
              },
              onCompleted: () => handleSuccess(e),
              onError,
            });
          },
          onError,
        });
      })
      .catch(() => {
        // validation error
      });
  };

  return (
    <BAIModal
      title={t('comp:BAIHuggingFaceRegistrySettingModal.HuggingFaceSettings')}
      confirmLoading={isInflightCreate || isInflightUpdate || isInflightAttach}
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
          {/* PILOT-DECISION (to-astryx W2-D): `Input.Password addonAfter` ->
              an `InputGroup` with the Edit action as a sibling. Astryx's
              `TextInput` has no addon slot at all (MAPPING §3.6 routes
              `addonAfter` to `InputGroup`), and the affordance was an `<a>`
              with an `onClick` and no `href` — i.e. a button wearing a link,
              with no keyboard access. It is now an Astryx `Link`, which
              renders a real button when it has no `href` (the same call
              `BAILink` made in wave 1, decision D3). */}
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
