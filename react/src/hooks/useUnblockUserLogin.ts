/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useUnblockUserLoginMutation } from '../__generated__/useUnblockUserLoginMutation.graphql';
import { App } from '../app-shim';
import { useBAILogger, useErrorMessageResolver } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

/**
 * Clears the failed-login block of a user (`unblockUserLogin`).
 */
export const useUnblockUserLogin = () => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();

  const [commitUnblock] = useMutation<useUnblockUserLoginMutation>(graphql`
    mutation useUnblockUserLoginMutation($id: UUID!) {
      unblockUserLogin(id: $id) {
        id
      }
    }
  `);

  return (userId: string) =>
    new Promise<void>((resolve) => {
      commitUnblock({
        variables: { id: userId },
        onCompleted: (_res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('error.UnknownError'));
            logger.error(errors);
          } else {
            message.success(t('credential.LoginUnblocked'));
          }
          resolve();
        },
        onError: (error) => {
          message.error(getErrorMessage(error, t('error.UnknownError')));
          logger.error(error);
          resolve();
        },
      });
    });
};
