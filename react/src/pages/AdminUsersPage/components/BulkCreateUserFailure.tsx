/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBulkErrorModal,
  type BAIBulkErrorModalProps,
  type BAIColumnsType,
  BAIText,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

/** One user the server refused to create, shaped for a table. */
export interface FailedUserCreation {
  key: string;
  email: string;
  username: string;
  message: string;
}

/** The `failed` list of `partialBulkCreateUser`. */
type BulkCreateFailures = ReadonlyArray<{
  readonly index: number;
  readonly message: string;
}>;

/**
 * A failed item names only its position in the request, so the email and the
 * username come from the item that was sent.
 */
export const toFailedUserCreations = (
  failed: BulkCreateFailures,
  items: ReadonlyArray<{ readonly email: string; readonly username: string }>,
): FailedUserCreation[] =>
  failed.map((failure) => ({
    key: String(failure.index),
    email: items[failure.index]?.email ?? '',
    username: items[failure.index]?.username ?? '',
    message: failure.message,
  }));

const useFailedUserColumns = (): BAIColumnsType<FailedUserCreation> => {
  'use memo';
  const { t } = useTranslation();

  return [
    {
      key: 'email',
      title: t('general.E-Mail'),
      dataIndex: 'email',
    },
    {
      key: 'username',
      title: t('credential.UserName'),
      dataIndex: 'username',
    },
    {
      key: 'message',
      title: t('dialog.error.Error'),
      dataIndex: 'message',
      render: (message: string) => <BAIText type="danger">{message}</BAIText>,
    },
  ];
};

interface BulkCreateUserErrorModalProps extends Omit<
  BAIBulkErrorModalProps<FailedUserCreation>,
  'columns' | 'dataSource' | 'alertDescription'
> {
  failedUsers: FailedUserCreation[];
  /**
   * How many users the server actually created. Reported by the mutation rather
   * than derived from the submitted count — the server may reject rows the
   * client considered valid.
   */
  createdCount: number;
}

/**
 * Lists the users a bulk create failed on, in its own modal — the single
 * failure report for both bulk-create entry points (FR-3419). Shown over the
 * still-open create form.
 */
export const BulkCreateUserErrorModal: React.FC<
  BulkCreateUserErrorModalProps
> = ({ failedUsers, createdCount, ...bulkErrorModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const columns = useFailedUserColumns();

  return (
    <BAIBulkErrorModal<FailedUserCreation>
      alertDescription={
        <>
          {t('credential.BulkCreateUserPartialFailureDescription')}{' '}
          {/* The counts are a secondary aside to the description above, so they
              are de-emphasized — same treatment as `AssignRoleModal`'s
              partial-failure counts (FR-3357), expressed through Astryx `Text`
              props rather than a hand-rolled `fontSize` token. */}
          <Text color="secondary" size="sm">
            {t('credential.BulkCreateUserPartialFailure', {
              successCount: createdCount,
              failCount: failedUsers.length,
            })}
          </Text>
        </>
      }
      columns={columns}
      dataSource={failedUsers}
      {...bulkErrorModalProps}
    />
  );
};
