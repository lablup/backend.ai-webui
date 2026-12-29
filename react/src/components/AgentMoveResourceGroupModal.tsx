/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentMoveResourceGroupModalFragment$key } from '../__generated__/AgentMoveResourceGroupModalFragment.graphql';
import { AgentMoveResourceGroupModalMutation } from '../__generated__/AgentMoveResourceGroupModalMutation.graphql';
import { AgentMoveResourceGroupModalSessionsQuery } from '../__generated__/AgentMoveResourceGroupModalSessionsQuery.graphql';
import { App } from '../app-shim';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIAdminResourceGroupSelect,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISkeleton,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

interface AgentMoveResourceGroupModalProps extends BAIModalProps {
  agentFrgmt?: AgentMoveResourceGroupModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

// The move is refused with `agent_update_conflict` while the agent has an
// active kernel or a session of another resource group designates it. `errors` are
// the GraphQL errors of the response.
const hasConflictCode = (errors: ReadonlyArray<object> | undefined) =>
  _.some(errors, (item) => {
    const code = (item as { extensions?: { code?: unknown } }).extensions?.code;
    return code === 'agent_update_conflict';
  });

// A failed request carries its GraphQL errors in `source.errors`.
const isConflictError = (error: Error) =>
  hasConflictCode(
    (error as { source?: { errors?: ReadonlyArray<object> } }).source?.errors,
  );

const ConflictingSessionsConfirm: React.FC<{
  agentId: string;
  agentName: string;
  isInFlight: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ agentId, agentName, isInFlight, onConfirm, onCancel }) => {
  'use memo';
  const { t } = useTranslation();
  const { agent } = useLazyLoadQuery<AgentMoveResourceGroupModalSessionsQuery>(
    graphql`
      query AgentMoveResourceGroupModalSessionsQuery($id: UUID!) {
        agent(id: $id) {
          sessions(
            filter: { state: { notIn: [TERMINATED, CANCELLED] } }
            limit: 50
          ) {
            items {
              id
              entityId
              name
            }
          }
        }
      }
    `,
    { id: agentId },
    { fetchPolicy: 'network-only' },
  );

  return (
    <BAIDeleteConfirmModal
      open
      title={t('agent.MoveResourceGroup')}
      description={t(
        _.isEmpty(agent?.sessions.items)
          ? 'agent.MoveBlockedByDesignation'
          : 'agent.MoveBlockedBySessions',
      )}
      okText={t('agent.TerminateSessionsAndMove')}
      items={_.map(agent?.sessions.items, (session) => ({
        key: session.entityId,
        label: session.name,
      }))}
      requireConfirmInput
      confirmText={agentName}
      confirmLoading={isInFlight}
      onOk={onConfirm}
      onCancel={onCancel}
    />
  );
};

const AgentMoveResourceGroupModal: React.FC<
  AgentMoveResourceGroupModalProps
> = ({ agentFrgmt = null, onRequestClose, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const [targetResourceGroupId, setTargetResourceGroupId] = useState<
    string | undefined
  >();
  const [isConflicting, setIsConflicting] = useState(false);

  const agent = useFragment(
    graphql`
      fragment AgentMoveResourceGroupModalFragment on Agent {
        entityId
        name
        resourceGroupId
      }
    `,
    agentFrgmt,
  );

  const [commitMove, isInFlightCommitMove] =
    useMutation<AgentMoveResourceGroupModalMutation>(graphql`
      mutation AgentMoveResourceGroupModalMutation(
        $id: UUID!
        $input: UpdateAgentResourceGroupInput!
      ) {
        updateAgentResourceGroup(id: $id, input: $input) {
          agent {
            id
            resourceGroupId
            resourceGroup {
              id
              name
            }
          }
          conflictingSessionIds
          terminatingSessionIds
        }
      }
    `);

  const close = (success?: boolean) => {
    setIsConflicting(false);
    setTargetResourceGroupId(undefined);
    onRequestClose(success);
  };

  const move = (force: boolean) => {
    if (!agent || !targetResourceGroupId) return;
    commitMove({
      variables: {
        id: agent.entityId,
        input: force
          ? {
              resourceGroupId: targetResourceGroupId,
              force: true,
              policy: 'TERMINATE',
            }
          : { resourceGroupId: targetResourceGroupId },
      },
      onCompleted(res, errors) {
        if (errors) {
          if (!force && hasConflictCode(errors)) {
            setIsConflicting(true);
          } else {
            message.error(errors[0]?.message);
          }
          return;
        }
        message.success(
          t('agent.AgentMoved', {
            count: res.updateAgentResourceGroup.terminatingSessionIds.length,
          }),
        );
        close(true);
      },
      onError(error) {
        if (!force && isConflictError(error)) {
          setIsConflicting(true);
        } else {
          message.error(getErrorMessage(error));
        }
      },
    });
  };

  return (
    <>
      <BAIModal
        {...modalProps}
        title={t('agent.MoveResourceGroup')}
        onCancel={() => close()}
        width={400}
        okText={t('agent.Move')}
        okButtonProps={{
          disabled:
            !targetResourceGroupId ||
            targetResourceGroupId === agent?.resourceGroupId,
        }}
        confirmLoading={isInFlightCommitMove && !isConflicting}
        onOk={() => move(false)}
      >
        <BAIFlex direction="column" align="stretch" gap="xs">
          <Text>{agent?.name}</Text>
          <Suspense fallback={<BAISkeleton />}>
            <BAIAdminResourceGroupSelect
              label={t('agent.ResourceGroup')}
              value={targetResourceGroupId ?? agent?.resourceGroupId}
              onChange={(value) =>
                setTargetResourceGroupId(_.isArray(value) ? value[0] : value)
              }
            />
          </Suspense>
        </BAIFlex>
      </BAIModal>
      {isConflicting && agent && (
        <Suspense fallback={null}>
          <ConflictingSessionsConfirm
            agentId={agent.entityId}
            agentName={agent.name}
            isInFlight={isInFlightCommitMove}
            onConfirm={() => move(true)}
            onCancel={() => setIsConflicting(false)}
          />
        </Suspense>
      )}
    </>
  );
};

export default AgentMoveResourceGroupModal;
