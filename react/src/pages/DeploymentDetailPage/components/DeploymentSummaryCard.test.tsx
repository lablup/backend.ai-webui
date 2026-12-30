/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentSummaryCard from './DeploymentSummaryCard';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// `t` returns the key, plus the count when one is passed.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) =>
      options?.count === undefined ? key : `${key}:${options.count}`,
  }),
}));

// The stub shows which revision record the drawer was opened with.
vi.mock('../../../components/DeploymentRevisionDetailDrawer', async () => {
  const React = await import('react');
  return {
    default: ({ open, revisionFrgmt, status, title }: any) =>
      open
        ? React.createElement(
            'div',
            { role: 'dialog', 'aria-label': title ?? 'revision-detail' },
            `${revisionFrgmt?.__id}:${status}`,
          )
        : null,
  };
});

const Harness: React.FC = () => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentSummaryCardTestQuery(
        $deploymentId: ID!
        $now: DateTime!
      ) {
        deployment(id: $deploymentId) {
          ...DeploymentSummaryCard_deployment @arguments(now: $now)
        }
      }
    `,
    { deploymentId: 'deployment-0000', now: '2026-01-01T00:00:00Z' },
  );
  return <DeploymentSummaryCard deploymentFrgmt={data.deployment} />;
};

const renderSummary = (deployment: Record<string, any>) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation: any) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        networkAccess: {
          endpointUrl: 'https://endpoint.example',
          openToPublic: false,
        },
        replicaState: { desiredReplicaCount: 3 },
        healthyReplicas: { count: 2 },
        uncheckedReplicas: { count: 0, edges: [] },
        currentRevision: {
          id: 'revision-7',
          revisionNumber: 7,
          modelRuntimeConfig: { runtimeVariant: { name: 'vllm' } },
          modelDefinition: { models: [] },
        },
        deployingRevision: null,
        accessTokens: { count: 0 },
        expiredAccessTokens: { count: 0 },
        expiringAccessTokens: { edges: [] },
        ...deployment,
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('DeploymentSummaryCard (#12028)', () => {
  const revision = (enable: boolean) => ({
    id: 'revision-7',
    revisionNumber: 7,
    modelRuntimeConfig: { runtimeVariant: { name: 'vllm' } },
    modelDefinition: { models: [{ service: { healthCheck: { enable } } }] },
  });

  it('does not count a running replica that awaits its first health check', async () => {
    renderSummary({
      healthyReplicas: { count: 1 },
      uncheckedReplicas: { count: 1 },
      currentRevision: revision(true),
    });
    expect(await screen.findByText('1 / 3')).toBeInTheDocument();
  });

  it('does not count an unchecked replica while a health-checked revision is being applied', async () => {
    // The first revision is rolling out: there is no current revision yet.
    renderSummary({
      healthyReplicas: { count: 0 },
      uncheckedReplicas: { count: 1 },
      currentRevision: null,
      deployingRevision: { ...revision(true), id: 'revision-8' },
    });
    expect(await screen.findByText('0 / 3')).toBeInTheDocument();
  });

  it('counts the serving replicas of a current revision without a health check while a health-checked one is applied', async () => {
    renderSummary({
      healthyReplicas: { count: 0 },
      uncheckedReplicas: {
        count: 3,
        edges: [
          { node: { id: 'r1', revisionId: 'uuid-7' } },
          { node: { id: 'r2', revisionId: 'uuid-7' } },
          { node: { id: 'r3', revisionId: 'uuid-8' } },
        ],
      },
      currentRevision: { ...revision(false), fieldId: 'uuid-7' },
      deployingRevision: {
        ...revision(true),
        id: 'revision-8',
        fieldId: 'uuid-8',
      },
    });
    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  });

  it('counts an unchecked running replica of a revision without a health check', async () => {
    renderSummary({
      healthyReplicas: { count: 0 },
      uncheckedReplicas: { count: 2 },
      currentRevision: revision(false),
    });
    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  });

  it('shows the endpoint, healthy of desired replicas, the current revision and its runtime', async () => {
    renderSummary({});

    expect(
      await screen.findByText('https://endpoint.example'),
    ).toBeInTheDocument();
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    expect(screen.getByText('#7')).toBeInTheDocument();
    expect(screen.getByText('vllm')).toBeInTheDocument();
    expect(screen.getByText('deployment.Private')).toBeInTheDocument();
    expect(
      screen.getByText('deployment.summary.ValidTokens:0'),
    ).toBeInTheDocument();
  });

  it('opens the current revision in the detail drawer from its number', async () => {
    renderSummary({});

    await userEvent.click(await screen.findByRole('button', { name: '#7' }));

    expect(
      screen.getByRole('dialog', { name: 'revision-detail' }),
    ).toHaveTextContent('revision-7:current');
  });

  it('opens the revision being applied in the detail drawer', async () => {
    renderSummary({
      deployingRevision: { id: 'revision-8', revisionNumber: 8 },
    });

    await userEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.summary.ApplyingRevisionNumber',
      }),
    );

    expect(
      screen.getByRole('dialog', {
        name: 'deployment.ApplyingRevisionDetail',
      }),
    ).toHaveTextContent('revision-8:deploying');
  });

  it('says the endpoint is not open yet when no URL is issued', async () => {
    renderSummary({
      networkAccess: { endpointUrl: null, openToPublic: false },
    });

    expect(
      await screen.findByText('deployment.summary.EndpointNotReady'),
    ).toBeInTheDocument();
  });

  it('marks a different revision that is being applied', async () => {
    renderSummary({
      deployingRevision: { id: 'revision-8', revisionNumber: 8 },
    });

    expect(
      await screen.findByText('deployment.summary.ApplyingRevisionNumber'),
    ).toBeInTheDocument();
  });

  it('does not say "no revision" while the first revision is being applied', async () => {
    renderSummary({
      currentRevision: null,
      deployingRevision: { id: 'revision-1', revisionNumber: 1 },
    });

    expect(
      await screen.findByText('deployment.summary.ApplyingRevisionNumber'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.summary.NoRevision'),
    ).not.toBeInTheDocument();
  });

  it('names the nearest expiry only when a token expires soon', async () => {
    renderSummary({
      accessTokens: { count: 2 },
      expiringAccessTokens: {
        edges: [
          {
            node: {
              id: 'token-1',
              expiresAt: dayjs().add(12, 'day').toISOString(),
            },
          },
        ],
      },
    });

    expect(
      await screen.findByText('deployment.summary.ValidTokensWithExpiry:2'),
    ).toBeInTheDocument();
  });

  it('does not count a token that expired within the current minute as valid', async () => {
    // The query's `now` is the start of the minute, so it still lists this one.
    renderSummary({
      accessTokens: { count: 1 },
      expiringAccessTokens: {
        edges: [
          {
            node: {
              id: 'token-1',
              expiresAt: dayjs().subtract(5, 'second').toISOString(),
            },
          },
        ],
      },
    });

    expect(
      await screen.findByText('deployment.summary.ValidTokens:0'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/deployment\.summary\.ValidTokensWithExpiry/),
    ).not.toBeInTheDocument();
  });

  it('leaves out every token that expired within the current minute', async () => {
    const expiredAgo = (seconds: number, id: string) => ({
      node: {
        id,
        expiresAt: dayjs().subtract(seconds, 'second').toISOString(),
      },
    });
    renderSummary({
      accessTokens: { count: 3 },
      expiringAccessTokens: {
        edges: [
          expiredAgo(20, 'token-1'),
          expiredAgo(5, 'token-2'),
          {
            node: {
              id: 'token-3',
              expiresAt: dayjs().add(3, 'day').toISOString(),
            },
          },
        ],
      },
    });

    expect(
      await screen.findByText('deployment.summary.ValidTokensWithExpiry:1'),
    ).toBeInTheDocument();
  });

  it('counts valid tokens without an expiry line when none expires soon', async () => {
    renderSummary({
      accessTokens: { count: 1 },
      expiringAccessTokens: {
        edges: [
          {
            node: {
              id: 'token-1',
              expiresAt: dayjs().add(400, 'day').toISOString(),
            },
          },
        ],
      },
    });

    expect(
      await screen.findByText('deployment.summary.ValidTokens:1'),
    ).toBeInTheDocument();
  });

  it('counts tokens that never expire and leaves out expired ones', async () => {
    renderSummary({
      accessTokens: { count: 3 },
      expiredAccessTokens: { count: 1 },
      expiringAccessTokens: { edges: [] },
    });

    expect(
      await screen.findByText('deployment.summary.ValidTokens:2'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/deployment\.summary\.ValidTokensWithExpiry/),
    ).not.toBeInTheDocument();
  });

  it('says a public deployment needs no token', async () => {
    renderSummary({
      networkAccess: {
        endpointUrl: 'https://endpoint.example',
        openToPublic: true,
      },
    });

    expect(
      await screen.findByText('deployment.summary.PublicAccess'),
    ).toBeInTheDocument();
  });
});
