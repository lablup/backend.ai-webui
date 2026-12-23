/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../app-shim';
import { useCreationFailure } from './useCreationFailure';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIMetadataList,
  BAIMetadataListItem,
  BAIText,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

/** The dialog for a session the manager did not create. */
export const useShowSessionCreationError = () => {
  'use memo';

  const { t } = useTranslation();
  const app = App.useApp();
  const describeFailure = useCreationFailure();

  return (error: unknown, image?: string) => {
    const failure = describeFailure(error, 'session');
    const imageName = failure.isImageRefusal ? image : undefined;
    app.modal.error({
      title: failure.title,
      content: (
        <BAIFlex direction="column" align="stretch" gap="md">
          <Text as="p" display="block">
            {failure.reason}
          </Text>
          {failure.code ? (
            <BAIMetadataList bordered size="small">
              {imageName ? (
                <BAIMetadataListItem label={t('general.Image')}>
                  {imageName}
                </BAIMetadataListItem>
              ) : null}
              <BAIMetadataListItem label={t('deployment.ErrorCode')}>
                <BAIText code>{failure.code}</BAIText>
              </BAIMetadataListItem>
            </BAIMetadataList>
          ) : null}
        </BAIFlex>
      ),
    });
  };
};
