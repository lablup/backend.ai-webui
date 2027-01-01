import { App } from '../../../app-shim';
import { Form, type FormInstance } from '../../../form-engine';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import useConnectedBAIClient from '../../../hooks/useConnectedBAIClient';
import useErrorMessageResolver from '../../../hooks/useErrorMessageResolver';
import BAIModal, { type BAIModalProps } from '../../BAIModal';
import BAITextInput from '../../BAITextInput';
import { FolderInfoContext } from './FolderInfoContext';
import { useMutation } from '@tanstack/react-query';
import React, { use, useRef } from 'react';

interface CreateFileModalProps extends BAIModalProps {
  onRequestClose: (success: boolean) => void;
}

const CreateFileModal: React.FC<CreateFileModalProps> = ({
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { targetVFolderId, currentPath } = use(FolderInfoContext);
  const baiClient = useConnectedBAIClient();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance>(null);

  // An empty file; the server refuses a name that exists.
  const createFileMutation = useMutation({
    mutationFn: (filePath: string) =>
      baiClient.vfolder.save_file(filePath, new Blob(), targetVFolderId),
    onSuccess: () => {
      onRequestClose(true);
      message.success(t('comp:FileExplorer.FileCreatedSuccessfully'));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
  });

  const createFile = () => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        createFileMutation.mutate(`${currentPath}/${values.fileName}`);
      })
      .catch(() => {});
  };

  return (
    <BAIModal
      title={t('comp:FileExplorer.CreateANewFile')}
      onCancel={() => onRequestClose(false)}
      okText={t('general.button.Create')}
      onOk={createFile}
      confirmLoading={createFileMutation.isPending}
      {...modalProps}
      width={400}
    >
      <Form ref={formRef} layout="vertical">
        <Form.Item
          name="fileName"
          label={t('comp:FileExplorer.FileName')}
          rules={[
            {
              required: true,
              message: t('comp:FileExplorer.PleaseEnterAFileName'),
            },
            {
              max: 255,
              message: t('comp:FileExplorer.MaxFileNameLength'),
            },
            {
              validator: (_, value) => {
                if (value && (value.includes('/') || value.includes('\\'))) {
                  return Promise.reject(
                    new Error(t('comp:FileExplorer.InvalidFileNameCharacters')),
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <BAITextInput
            aria-label={t('comp:FileExplorer.FileName')}
            placeholder={t('comp:FileExplorer.FileNamePlaceholder')}
            disabled={createFileMutation.isPending}
          />
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default CreateFileModal;
