/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionStatusDetailModalFragment$key } from '../../__generated__/SessionStatusDetailModalFragment.graphql';
import { useCurrentUserRole } from '../../hooks/backendai';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import SessionStatusBadge from './SessionStatusBadge';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import * as stylex from '@stylexjs/stylex';
import {
  BAIMetadataListItem,
  BAIFlex,
  BAIMetadataList,
  BAIModal,
  type BAIModalProps,
  BAIText,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { map } from 'lodash-es';
import { CircleCheck, CircleX } from 'lucide-react';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const styles = stylex.create({
  predicateMsg: {
    maxWidth: 350,
  },
});

type Predicates = {
  name: string;
  msg: string;
};

type ErrorCollection = {
  name: string;
  repr: string;
  src: string;
  agent_id?: string;
  traceback?: string;
};

type StatusData = {
  kernel?: {
    exit_code: number | string;
  };
  session?: {
    status: string;
  };
  scheduler?: {
    failed_predicates: Array<Predicates>;
    passed_predicates: Array<Predicates>;
    retries: number;
    last_try: string;
    msg?: string;
  };
  error?: {
    name: string;
    repr: string;
    src: string;
    collection: Array<ErrorCollection>;
  };
};

// antd `ModalProps` -> BUI `BAIModalProps` (§6: a type-only antd import is
// still an antd import). The render was already `BAIModal`.
interface SessionStatusDetailModalProps extends BAIModalProps {
  sessionFrgmt: SessionStatusDetailModalFragment$key;
}

const SessionStatusDetailModal: React.FC<SessionStatusDetailModalProps> = ({
  sessionFrgmt,
  ...modalProps
}) => {
  const { t } = useTranslation();
  const userRole = useCurrentUserRole();
  const loginConfig = useEffectiveLoginConfig();

  const session = useFragment(
    graphql`
      fragment SessionStatusDetailModalFragment on ComputeSessionNode {
        id
        name
        status
        status_info
        status_data
        starts_at
        ...SessionStatusBadgeFragment
      }
    `,
    sessionFrgmt,
  );
  const statusData: StatusData = JSON.parse(session.status_data || '{}');

  return (
    <BAIModal
      title={
        <>
          {t('session.StatusInfo')}
          <span style={{ fontWeight: 'normal' }}>
            <SessionStatusBadge
              sessionFrgmt={session}
              showQueuePosition={false}
            />
          </span>
        </>
      }
      footer={null}
      width={450}
      {...modalProps}
    >
      {/* antd `Descriptions size="small" column={1}` -> Astryx MetadataList.
          PILOT-DECISION: `size="small"` and `Descriptions.Item span` have no
          MetadataList equivalent (MAPPING.md §4) and are dropped; the nested
          "Predicate checks" Descriptions collapses into a labeled item. */}
      <BAIMetadataList columns="single">
        <BAIMetadataListItem label={t('session.SessionName')}>
          <BAIText copyable ellipsis={{ tooltip: true }}>
            {session.name ?? ''}
          </BAIText>
        </BAIMetadataListItem>
        {statusData?.kernel ? (
          <BAIMetadataListItem label={t('session.KernelExitCode')}>
            {statusData.kernel.exit_code}
          </BAIMetadataListItem>
        ) : null}
        {statusData?.session ? (
          <BAIMetadataListItem label={t('session.SessionStatus')}>
            {statusData.session?.status}
          </BAIMetadataListItem>
        ) : null}
        {statusData?.scheduler ? (
          <>
            <BAIMetadataListItem label={t('session.LastTry')}>
              {dayjs(statusData.scheduler?.last_try).format('lll')}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('session.TotalRetries')}>
              {statusData.scheduler?.retries}
            </BAIMetadataListItem>
            {statusData.scheduler?.msg && (
              <BAIMetadataListItem label={t('session.Message')}>
                {statusData.scheduler?.msg}
              </BAIMetadataListItem>
            )}
            <BAIMetadataListItem label={t('session.PredicateChecks')}>
              <BAIFlex direction="column" gap="md" align="stretch">
                {map(statusData.scheduler?.failed_predicates, (p) => {
                  return (
                    <BAIFlex gap="xs" align="start" key={p.name}>
                      <CircleX
                        style={{
                          color: 'var(--color-error)',
                          marginTop: 4,
                          flexShrink: 0,
                        }}
                        size={16}
                      />
                      <BAIFlex direction="column" align="stretch">
                        <Text>{p.name}</Text>
                        <Text color="secondary" xstyle={styles.predicateMsg}>
                          {p.msg}
                        </Text>
                      </BAIFlex>
                    </BAIFlex>
                  );
                })}
                {map(statusData.scheduler?.passed_predicates, (p) => {
                  return (
                    <BAIFlex gap="xs" align="start" key={p.name}>
                      <CircleCheck
                        style={{
                          color: 'var(--color-success)',
                          marginTop: 4,
                          flexShrink: 0,
                        }}
                        size={16}
                      />
                      <BAIFlex direction="column" align="stretch">
                        <Text>{p.name}</Text>
                        <Text color="secondary" xstyle={styles.predicateMsg}>
                          {p.msg}
                        </Text>
                      </BAIFlex>
                    </BAIFlex>
                  );
                })}
              </BAIFlex>
            </BAIMetadataListItem>
          </>
        ) : null}
        {statusData?.error
          ? map(statusData?.error?.collection ?? statusData, (collection) => {
              return (
                <Fragment key={collection.name}>
                  {(userRole === 'superadmin' || !loginConfig.hideAgents) &&
                    collection?.agent_id && (
                      <BAIMetadataListItem label={t('session.AgentId')}>
                        {collection?.agent_id}
                      </BAIMetadataListItem>
                    )}
                  <BAIMetadataListItem label={t('dialog.error.Error')}>
                    <Token color="red" label={collection.name} />
                  </BAIMetadataListItem>
                  <BAIMetadataListItem label={t('session.Message')}>
                    {collection.repr}
                  </BAIMetadataListItem>
                  {collection?.traceback && (
                    <BAIMetadataListItem label={t('session.Traceback')}>
                      <pre>{collection?.traceback}</pre>
                    </BAIMetadataListItem>
                  )}
                </Fragment>
              );
            })
          : null}
      </BAIMetadataList>
    </BAIModal>
  );
};

export default SessionStatusDetailModal;
