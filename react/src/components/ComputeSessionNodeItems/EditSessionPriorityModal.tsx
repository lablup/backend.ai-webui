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
import {
  chunk as lodashChunk,
  groupBy,
  isEmpty,
  isUndefined,
  map,
} from 'lodash-es';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

const SESSION_PRIORITY_MIN = 0;
const SESSION_PRIORITY_MAX = 100;
// Matches the manager's SESSION_PRIORITY_DEFAULT; the column is non-null
// server-side, so this only guards the fragment's nullable typing.
const SESSION_PRIORITY_DEFAULT = 10;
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
      fragment EditSessionPriorityModalFragment on ComputeSessionNode
      @relay(plural: true) {
        id @required(action: NONE)
        name
        priority
      }
    `,
    sessionFrgmts,
  );
  const filteredSessions = filterOutNullAndUndefined(sessions ?? []);
  const isBulkEdit = filteredSessions.length > 1;

  const [commitModifySessionPriority, isInFlight] =
    useMutation<EditSessionPriorityModalMutation>(graphql`
      mutation EditSessionPriorityModalMutation(
        $input: ModifyComputeSessionInput!
      ) {
        modify_compute_session(input: $input) {
          item {
            id
            priority
          }
        }
      }
    `);

  const commitOne = (id: string, priority: number) =>
    new Promise<void>((resolve, reject) => {
      commitModifySessionPriority({
        variables: {
          input: {
            id,
            priority,
          },
        },
        onCompleted(res, errors) {
          if (!res?.modify_compute_session?.item || errors) {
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
        if (filteredSessions.length === 0 || isUndefined(values.priority)) {
          onRequestClose();
          return;
        }
        // TODO(needs-backend): replace this per-session loop with a single
        // bulk mutation once the core supports one.
        const results: PromiseSettledResult<void>[] = [];
        for (const chunk of lodashChunk(
          filteredSessions,
          MUTATION_CONCURRENCY,
        )) {
          results.push(
            ...(await Promise.allSettled(
              chunk.map((session) => commitOne(session.id, values.priority)),
            )),
          );
        }
        const { fulfilled, rejected } = groupBy(
          results,
          (result) => result.status,
        );
        if (!isEmpty(rejected)) {
          message.error(t('session.FailToUpdatePriority'));
          // Keep the modal open so the user can retry the failed sessions.
          return;
        }
        if (!isEmpty(fulfilled)) {
          message.success(t('session.PrioritySuccessfullyUpdated'));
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
            priority: isBulkEdit
              ? undefined
              : (filteredSessions[0]?.priority ?? SESSION_PRIORITY_DEFAULT),
          }}
        >
          {/* Display-only field; `required` only suppresses the global
              requiredMark's "(Optional)" label on non-required items. */}
          <Form.Item label={t('session.SessionName')} required>
            {isBulkEdit ? (
              <BAITokenList
                items={map(
                  filteredSessions,
                  (session) => session.name || session.id,
                )}
              />
            ) : (
              <Text>{filteredSessions[0]?.name}</Text>
            )}
          </Form.Item>
          {isBulkEdit ? (
            <BAIBulkEditFormItem label={t('session.Priority')} name="priority">
              <BAINumberInput
                width="100%"
                aria-label={t('session.Priority')}
                min={SESSION_PRIORITY_MIN}
                max={SESSION_PRIORITY_MAX}
                step={1}
                isIntegerOnly
              />
            </BAIBulkEditFormItem>
          ) : (
            <Form.Item
              label={t('session.Priority')}
              name="priority"
              rules={[
                {
                  required: true,
                  message: t('data.explorer.ValueRequired'),
                },
              ]}
            >
              <BAINumberInput
                width="100%"
                aria-label={t('session.Priority')}
                min={SESSION_PRIORITY_MIN}
                max={SESSION_PRIORITY_MAX}
                step={1}
                isIntegerOnly
              />
            </Form.Item>
          )}
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default EditSessionPriorityModal;
