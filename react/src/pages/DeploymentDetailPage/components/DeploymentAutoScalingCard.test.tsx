/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentAutoScalingCard from './DeploymentAutoScalingCard';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/backendai')>();
  return {
    ...originalModule,
    useCurrentUserInfo: () => [{ email: 'me@backend.ai' }, vi.fn()],
  };
});

const Harness: React.FC = () => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentAutoScalingCardTestQuery($deploymentId: ID!) {
        deployment(id: $deploymentId) {
          ...DeploymentAutoScalingCard_deployment
        }
      }
    `,
    { deploymentId: 'deployment-0000' },
  );
  return <DeploymentAutoScalingCard deploymentFrgmt={data.deployment} />;
};

const RULE_ROW = {
  node: {
    id: btoa('AutoScalingRule:rule-0000'),
    fieldId: 'rule-0000',
    metricName: 'cpu_util',
    metricSource: 'KERNEL',
    createdAt: '2026-12-01T00:00:00Z',
  },
};

let environment: RelayMockEnvironment;

const renderCard = ({
  search = '',
  onUrlUpdate,
}: {
  search?: string;
  onUrlUpdate?: (event: { searchParams: URLSearchParams }) => void;
} = {}) => {
  environment = createMockEnvironment();
  const resolve = (operation: any) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        id: btoa('ModelDeployment:deployment-0000'),
        metadata: { status: 'READY' },
        creator: { basicInfo: { email: 'me@backend.ai' } },
        autoScalingRules: { count: 30, edges: [RULE_ROW] },
      }),
    });
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={search} onUrlUpdate={onUrlUpdate}>
        <Suspense fallback={null}>
          <Harness />
        </Suspense>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  return resolve;
};

const listQueryVariables = () =>
  environment.mock
    .getAllOperations()
    .find(
      (operation) =>
        operation.request.node.params.name ===
        'DeploymentAutoScalingCardListQuery',
    )?.request.variables;

describe('DeploymentAutoScalingCard — table state in the URL (#12028)', () => {
  it('reads the page, the order and the filter from its `as*` keys', async () => {
    const filter = { createdAt: { after: '2026-12-01T00:00:00Z' } };
    renderCard({
      search: `?asCurrent=2&asPageSize=20&asOrder=createdAt&asFilter=${encodeURIComponent(
        JSON.stringify(filter),
      )}`,
    });

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()).toMatchObject({
      limit: 20,
      offset: 20,
      orderBy: [{ field: 'CREATED_AT', direction: 'ASC' }],
      filter,
    });
  });

  it('falls back to the newest rules first with no keys', async () => {
    renderCard();

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()).toMatchObject({
      limit: 10,
      offset: 0,
      orderBy: [{ field: 'CREATED_AT', direction: 'DESC' }],
      filter: null,
    });
  });

  it('writes a changed order to `asOrder` and goes back to the first page', async () => {
    const onUrlUpdate = vi.fn();
    const resolve = renderCard({ search: '?asCurrent=2', onUrlUpdate });
    await waitFor(() => {
      environment.mock
        .getAllOperations()
        .forEach((operation) =>
          environment.mock.resolve(operation, resolve(operation)),
        );
      expect(screen.getByText('autoScalingRule.CreatedAt')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('autoScalingRule.CreatedAt'));

    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall![0];
    expect(searchParams.get('asOrder')).toMatch(/createdAt$/);
    expect(searchParams.get('asCurrent')).toBeNull();
  });
});
