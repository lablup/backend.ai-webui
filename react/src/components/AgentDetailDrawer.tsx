/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentDetailDrawerQuery } from '../__generated__/AgentDetailDrawerQuery.graphql';
import AgentDetailDrawerContent from './AgentDetailDrawerContent';
import AutoUpdateFetchKeyButton from './AutoUpdateFetchKeyButton';
import {
  BAIDrawer,
  type BAIDrawerProps,
  BAISkeleton,
  INITIAL_FETCH_KEY,
  useFetchKey,
} from 'backend.ai-ui';
import { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface AgentDetailDrawerProps extends Omit<
  BAIDrawerProps,
  'onClose' | 'title' | 'extra' | 'children'
> {
  onRequestClose?: () => void;
  /** `entityId` (UUID) of the agent to show. */
  agentId?: string | null;
}

const AgentDetailDrawerBody: React.FC<{
  agentId: string;
  fetchKey: string;
}> = ({ agentId, fetchKey }) => {
  'use memo';
  const data = useLazyLoadQuery<AgentDetailDrawerQuery>(
    graphql`
      query AgentDetailDrawerQuery($id: UUID!) {
        agent(id: $id) {
          ...AgentDetailDrawerContentFragment
        }
        statusHistories: scopedTransitionHistories(
          target: { type: "agent", id: $id }
          filter: { category: { equals: OBSERVED_STATE } }
          limit: 1
        ) {
          items {
            createdAt
          }
        }
      }
    `,
    { id: agentId },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );

  return data.agent ? (
    <AgentDetailDrawerContent
      agentFrgmt={data.agent}
      fetchKey={fetchKey}
      statusChangedAt={data.statusHistories.items[0]?.createdAt}
    />
  ) : null;
};

const AgentDetailDrawer: React.FC<AgentDetailDrawerProps> = ({
  onRequestClose,
  agentId,
  ...drawerProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  return (
    <BAIDrawer
      {...drawerProps}
      onClose={onRequestClose}
      side="end"
      size={800}
      title={t('agent.AgentInfo')}
      extra={
        <AutoUpdateFetchKeyButton
          settingId="agent-detail"
          loading={deferredFetchKey !== fetchKey}
          value={fetchKey}
          onChange={(next) => updateFetchKey(next)}
        />
      }
    >
      <Suspense fallback={<BAISkeleton />}>
        {agentId && (
          <AgentDetailDrawerBody
            agentId={agentId}
            fetchKey={deferredFetchKey}
          />
        )}
      </Suspense>
    </BAIDrawer>
  );
};

export default AgentDetailDrawer;
