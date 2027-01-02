/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  fetchSessionLogsQuery,
  fetchSessionLogsQuery$data,
  fetchSessionLogsQuery$variables,
} from '../../__generated__/fetchSessionLogsQuery.graphql';
import { fetchQuery, graphql } from 'react-relay';
import type { IEnvironment } from 'relay-runtime';

type SessionLogEdge =
  fetchSessionLogsQuery$data['scopedSessionLogConnection']['edges'][number];

/** `time` stays the server's string: a `Date` drops what is below a millisecond. */
export type SessionLogLine = SessionLogEdge['node'] &
  Pick<SessionLogEdge, 'cursor'>;

export interface SessionLogPage {
  /** In the order the query asked for. */
  lines: ReadonlyArray<SessionLogLine>;
  hasNextPage: boolean;
}

export const fetchSessionLogs = async (
  environment: IEnvironment,
  variables: fetchSessionLogsQuery$variables,
): Promise<SessionLogPage> => {
  const data = await fetchQuery<fetchSessionLogsQuery>(
    environment,
    graphql`
      query fetchSessionLogsQuery(
        $scope: SessionLogScope!
        $since: DateTime
        $until: DateTime
        $stream: SessionLogStream
        $contains: String
        $kernelIds: [UUID!]
        $replicaIds: [UUID!]
        $order: SessionLogOrder
        $first: Int
        $after: String
      ) {
        scopedSessionLogConnection(
          scope: $scope
          since: $since
          until: $until
          stream: $stream
          contains: $contains
          kernelIds: $kernelIds
          replicaIds: $replicaIds
          order: $order
          first: $first
          after: $after
        ) {
          edges {
            cursor
            node {
              time
              sessionId
              kernelId
              replicaId
              stream
              body
            }
          }
          pageInfo {
            hasNextPage
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'network-only' },
  ).toPromise();
  const connection = data!.scopedSessionLogConnection;

  return {
    lines: connection.edges.map(({ cursor, node }) => ({ ...node, cursor })),
    hasNextPage: connection.pageInfo.hasNextPage,
  };
};

/** One `<time> <body>` row per line, the body alone when the time is unknown. */
export const sessionLogText = (
  lines: ReadonlyArray<SessionLogLine>,
  formatTime: (time: string) => string = (time) => time,
): string =>
  lines
    .map(({ time, body }) => (time ? `${formatTime(time)} ${body}` : body))
    .join('\n');

/** How many rows `LazyLog` shows the lines in: it also breaks at a lone `\r`. */
export const sessionLogRowCount = (
  lines: ReadonlyArray<SessionLogLine>,
  formatTime?: (time: string) => string,
): number =>
  lines.length
    ? `${sessionLogText(lines, formatTime)}\n`.split(/\r\n|\r|\n/).length - 1
    : 0;
