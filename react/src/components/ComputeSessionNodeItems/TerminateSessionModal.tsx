/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  TerminateSessionModalFragment$data,
  TerminateSessionModalFragment$key,
} from '../../__generated__/TerminateSessionModalFragment.graphql';
import { TerminateSessionModalMutation } from '../../__generated__/TerminateSessionModalMutation.graphql';
import { App } from '../../app-shim';
import { useCurrentUserRole } from '../../hooks/backendai';
import { Card } from '@lablup/ui-common/Card';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  filterOutNullAndUndefined,
  BAIBulkErrorModal,
  type BAIColumnsType,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAIText,
  BAICheckboxInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// TODO: use the shared partial bulk limit once the folder list PR (#11989) exports it.
const TERMINATE_ITEMS_PER_REQUEST = 100;

interface TerminateFailure {
  key: string;
  name: string;
  message: string;
}

interface TerminateSessionModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  /** Sessions to terminate. One element terminates one session. */
  sessionFrgmts?: TerminateSessionModalFragment$key;
  /** `success` is true once any session was terminated; `failedSessionIds`
   *  holds the `entityId`s of the sessions that were not, for a retry. */
  onRequestClose: (
    success: boolean,
    failedSessionIds?: ReadonlyArray<string>,
  ) => void;
}

// antd-style `createStyles` (`.custom ul { ... }`) -> StyleX applied directly
// on the <ul> elements (P17: keep replacement CSS component-scoped).
const styles = stylex.create({
  warningList: {
    listStyleType: 'circle',
    paddingLeft: 20,
  },
  // antd `Typography.Paragraph type="danger"` — Astryx TextColor has no
  // danger hue (MAPPING.md §3.4); the semantic error token is applied
  // directly. `--color-error` is a declared Astryx variable (P19-checked).
  dangerText: {
    color: 'var(--color-error)',
  },
});

type SessionForTerminateModal = NonNullable<
  TerminateSessionModalFragment$data[number]
>;

/**
 * Asks the manager to terminate the sessions: the request writes the desired
 * state, and the observed state follows. The mutation answers for each
 * session, and the ones that failed are listed in `BAIBulkErrorModal`.
 */
const TerminateSessionModal: React.FC<TerminateSessionModalProps> = ({
  sessionFrgmts,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const userRole = useCurrentUserRole();
  const [isForce, setIsForce] = useState(false);
  // Per-session failures of the last request; `terminatedCount` decides
  // whether dismissing the report also closes this modal.
  const [failureReport, setFailureReport] = useState<{
    failures: TerminateFailure[];
    total: number;
    terminatedCount: number;
  } | null>(null);

  const sessions: ReadonlyArray<SessionForTerminateModal> =
    filterOutNullAndUndefined(
      useFragment(
        graphql`
          fragment TerminateSessionModalFragment on Session
          @relay(plural: true) {
            id
            entityId
            name
            kernels(limit: 100) {
              items {
                fieldId
                containerId
                agent {
                  entityId
                  name
                }
              }
            }
          }
        `,
        sessionFrgmts,
      ) ?? [],
    );

  const [commitTerminate, isInFlight] =
    useMutation<TerminateSessionModalMutation>(graphql`
      mutation TerminateSessionModalMutation(
        $input: PartialBulkTerminateSessionInput!
      ) {
        partialBulkTerminateSession(input: $input) {
          successes {
            id
            state
            desiredState
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const handleClose = (
    success: boolean,
    failedSessionIds?: ReadonlyArray<string>,
  ) => {
    setIsForce(false);
    onRequestClose(success, failedSessionIds);
  };

  const reportFailures = (
    failures: TerminateFailure[],
    terminatedCount: number,
  ) => {
    message.error(
      t('session.TerminateSessionsPartialFailureDescription', {
        failed: failures.length,
        total: sessions.length,
      }),
    );
    setFailureReport({ failures, total: sessions.length, terminatedCount });
  };

  const failureColumns: BAIColumnsType<TerminateFailure> = [
    { key: 'name', title: t('session.SessionName'), dataIndex: 'name' },
    { key: 'message', title: t('dialog.error.Error'), dataIndex: 'message' },
  ];

  // Containers of all target sessions, grouped by agent, for the
  // force-terminate cleanup hint. `agent` is null without read permission.
  const containersByAgent = _.groupBy(
    _.flatMap(sessions, (session) =>
      _.filter(
        session.kernels.items,
        (kernel) => !_.isEmpty(kernel.containerId),
      ),
    ),
    (kernel) => kernel.agent?.name ?? '-',
  );

  return (
    <>
      <BAIModal
        centered
        title={t('session.TerminateSession')}
        confirmLoading={isInFlight}
        onOk={() => {
          if (sessions.length === 0) {
            handleClose(false);
            return;
          }
          const nameById = _.fromPairs(
            sessions.map((session) => [session.entityId, session.name]),
          );
          const failures: TerminateFailure[] = [];
          let terminatedCount = 0;
          // The mutation takes at most TERMINATE_ITEMS_PER_REQUEST ids; a chunk
          // that ends in a request error counts only its own sessions failed.
          const chunks = _.chunk(
            sessions.map((session) => session.entityId),
            TERMINATE_ITEMS_PER_REQUEST,
          );
          const finish = () => {
            if (failures.length === 0) {
              message.success(
                sessions.length === 1
                  ? t('session.SessionTerminated')
                  : t('session.SessionsTerminated'),
              );
              handleClose(true);
              return;
            }
            reportFailures(failures, terminatedCount);
          };
          const sendChunk = (index: number) => {
            const ids = chunks[index];
            if (!ids) {
              finish();
              return;
            }
            const failChunk = (reason: string) => {
              failures.push(
                ...ids.map((id) => ({
                  key: id,
                  name: nameById[id] ?? id,
                  message: reason,
                })),
              );
              sendChunk(index + 1);
            };
            commitTerminate({
              variables: { input: { ids, force: isForce } },
              onCompleted: (response, errors) => {
                if (errors && errors.length > 0) {
                  failChunk(errors[0]?.message ?? t('general.ErrorOccurred'));
                  return;
                }
                const { successes, failed } =
                  response.partialBulkTerminateSession;
                terminatedCount += successes.length;
                failures.push(
                  ...failed.map((failure) => ({
                    key: failure.id,
                    name: nameById[failure.id] ?? failure.id,
                    message: failure.message,
                  })),
                );
                sendChunk(index + 1);
              },
              onError: (error) => failChunk(error.message),
            });
          };
          sendChunk(0);
        }}
        okText={isForce ? t('button.ForceTerminate') : t('session.Terminate')}
        okType="danger"
        okButtonProps={{
          type: isForce ? 'primary' : 'default',
        }}
        onCancel={() => handleClose(false)}
        {...modalProps}
      >
        <BAIFlex direction="column" align="stretch" gap={'xs'}>
          <Text>{t('userSettings.SessionTerminationDialog')}</Text>
          {/* PILOT-DECISION: antd `Typography.Text mark` (yellow highlight) has
              no Astryx destination (MAPPING.md §3.4 — NONE); emphasis is kept
              via semibold weight instead. */}
          <Text weight="semibold">
            {sessions.length === 1
              ? sessions[0]?.name
              : `${sessions.length} sessions`}
          </Text>
          <BAICheckboxInput
            value={isForce}
            onChange={(checked) => {
              setIsForce(checked);
            }}
          >
            {t('button.ForceTerminate')}
          </BAICheckboxInput>
          {isForce && (
            <Card variant="muted">
              <Text as="p" display="block" xstyle={styles.dangerText}>
                {t('session.ForceTerminateWarningMsg')}
              </Text>
              <ul {...stylex.props(styles.warningList)}>
                <li>{t('session.ForceTerminateWarningMsg2')}</li>
                <li>{t('session.ForceTerminateWarningMsg3')}</li>
              </ul>
              {userRole === 'superadmin' && (
                <Card variant="default">
                  <BAIFlex direction="column" align="stretch" gap="xs">
                    <Heading level={5}>
                      {t('session.ContainerToCleanUp')}
                    </Heading>
                    {_.map(containersByAgent, (kernels, agentName) => (
                      <React.Fragment key={agentName}>
                        {agentName}
                        <ul {...stylex.props(styles.warningList)}>
                          {kernels.map((kernel) => (
                            <li key={kernel.fieldId}>
                              <BAIText copyable>
                                {kernel.containerId ?? ''}
                              </BAIText>
                            </li>
                          ))}
                        </ul>
                      </React.Fragment>
                    ))}
                  </BAIFlex>
                </Card>
              )}
            </Card>
          )}
        </BAIFlex>
      </BAIModal>
      <BAIBulkErrorModal<TerminateFailure>
        open={!!failureReport}
        alertDescription={t(
          'session.TerminateSessionsPartialFailureDescription',
          {
            failed: failureReport?.failures.length ?? 0,
            total: failureReport?.total ?? 0,
          },
        )}
        columns={failureColumns}
        dataSource={failureReport?.failures ?? []}
        onRequestClose={() => {
          setFailureReport(null);
          // A partial success closes the confirm and refreshes the list; the
          // failed sessions stay selected. A full failure keeps it open.
          if (failureReport && failureReport.terminatedCount > 0) {
            handleClose(
              true,
              failureReport.failures.map((failure) => failure.key),
            );
          }
        }}
      />
    </>
  );
};

export default TerminateSessionModal;
