/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ChatModel } from '../../../../components/Chat/ChatModel';
import { BAISelect, type BAISelectProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';

interface ModelSelectProps extends BAISelectProps {
  models?: Array<ChatModel>;
  deploymentName?: string | null;
}

const ModelSelect: React.FC<ModelSelectProps> = ({
  models,
  deploymentName,
  ...selectProps
}) => {
  'use memo';

  const { t } = useTranslation();

  const modelOptions = _.map(models, ({ name }) => ({
    label: name,
    value: name,
  }));

  return (
    <BAISelect
      placeholder={t('chatui.SelectModel')}
      style={{
        fontWeight: 'normal',
      }}
      showSearch
      // Grouped so the deployment name shows as the list's section title.
      options={
        deploymentName
          ? [
              {
                label: t('chatui.DeploymentModels', { name: deploymentName }),
                options: modelOptions,
              },
            ]
          : modelOptions
      }
      popupMatchSelectWidth={false}
      {...selectProps}
    />
  );
};

export default ModelSelect;
