/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { EditSessionPriorityModalFragment$key } from '../../__generated__/EditSessionPriorityModalFragment.graphql';
import { EditSessionPriorityModalMutation } from '../../__generated__/EditSessionPriorityModalMutation.graphql';
import { App } from '../../app-shim';
import { Form, FormInstance } from '../../form-engine';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBulkEditFormItem,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAITokenList,
  filterOutNullAndUndefined,
  BAINumberInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

const SESSION_TIER_MIN = 0;
const SESSION_TIER_MAX = 100;
// Selection is preserved across pages, so a bulk edit can target an unbounded
// number of sessions — commit in chunks to cap concurrent mutations.
const MUTATION_CONCURRENCY = 10;

interface EditSessionPriorityModalProps extends BAIModalProps {
  sessionFrgmts: EditSessionPriorityModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

const EditSessionPriorityModal: React.FC<EditSessionPriorityModalProps> = ({
  sessionFrgmts,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const formRef = useRef<FormInstance>(null);

  const sessions = useFragment(
    graphql`
      fragment EditSessionPriorityModalFragment on Session
      @relay(plural: true) {
        id @required(action: NONE)
        entityId
        name
        tier
        priority
      }
    `,
    sessionFrgmts,
  );
  const filteredSessions = filterOutNullAndUndefined(sessions ?? []);
  const isBulkEdit = filteredSessions.length > 1;

  const [commitModifySessionTier, isInFlight] =
    useMutation<EditSessionPriorityModalMutation>(graphql`
      mutation EditSessionPriorityModalMutation(
        $id: UUID!
        $input: UpdateSessionInput!
      ) {
        updateSession(id: $id, input: $input) {
          id
          tier
          priority
        }
      }
    `);

  const commitOne = (id: string, tier: number) =>
    new Promise<void>((resolve, reject) => {
      commitModifySessionTier({
        variables: {
          id,
          input: { tier },
        },
        onCompleted(res, errors) {
          if (!res?.updateSession || errors) {
            reject(new Error(errors?.[0]?.message));
          } else {
            resolve();
          }
        },
        onError: reject,
      });
    });

  const handleOk = () => {
    return formRef.current
      ?.validateFields()
      .then(async (values) => {
        // `undefined` means "Keep as is" in bulk mode — nothing to commit.
        if (filteredSessions.length === 0 || _.isUndefined(values.tier)) {
          onRequestClose();
          return;
        }
        // TODO(needs-backend): replace this per-session loop with a single
        // bulk mutation once the API has one.
        const results: PromiseSettledResult<void>[] = [];
        for (const chunk of _.chunk(filteredSessions, MUTATION_CONCURRENCY)) {
          results.push(
            ...(await Promise.allSettled(
              chunk.map((session) => commitOne(session.entityId, values.tier)),
            )),
          );
        }
        const { fulfilled, rejected } = _.groupBy(
          results,
          (result) => result.status,
        );
        if (!_.isEmpty(rejected)) {
          message.error(t('session.FailToUpdateTier'));
          // Keep the modal open so the user can retry the failed sessions.
          return;
        }
        if (!_.isEmpty(fulfilled)) {
          message.success(t('session.TierSuccessfullyUpdated'));
        }
        onRequestClose(true);
      })
      .catch(() => {
        // Keep the modal open when form validation rejects.
      });
  };

  return (
    <BAIModal
      title={t('session.SessionSettings')}
      okText={t('button.Save')}
      onOk={handleOk}
      onCancel={() => onRequestClose()}
      confirmLoading={isInFlight}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <Form
          ref={formRef}
          layout="vertical"
          preserve={false}
          initialValues={{
            // Bulk edit starts in "Keep as is" (undefined) so unchanged
            // sessions are excluded from submission.
            tier: isBulkEdit ? undefined : filteredSessions[0]?.tier,
          }}
        >
          {/* Display-only field; `required` only suppresses the global
              requiredMark's "(Optional)" label on non-required items. */}
          <Form.Item label={t('session.SessionName')} required>
            {isBulkEdit ? (
              <BAITokenList
                items={_.map(
                  filteredSessions,
                  (session) => session.name || session.entityId,
                )}
              />
            ) : (
              <Text>{filteredSessions[0]?.name}</Text>
            )}
          </Form.Item>
          {isBulkEdit ? (
            <BAIBulkEditFormItem label={t('session.Tier')} name="tier">
              <BAINumberInput
                width="100%"
                aria-label={t('session.Tier')}
                min={SESSION_TIER_MIN}
                max={SESSION_TIER_MAX}
                step={1}
                isIntegerOnly
              />
            </BAIBulkEditFormItem>
          ) : (
            <>
              <Form.Item
                label={t('session.Tier')}
                name="tier"
                rules={[
                  {
                    required: true,
                    message: t('data.explorer.ValueRequired'),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('session.Tier')}
                  min={SESSION_TIER_MIN}
                  max={SESSION_TIER_MAX}
                  step={1}
                  isIntegerOnly
                />
              </Form.Item>
              <Form.Item label={t('session.Priority')} required>
                <Text>{filteredSessions[0]?.priority}</Text>
              </Form.Item>
            </>
          )}
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default EditSessionPriorityModal;
