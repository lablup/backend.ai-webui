/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentEventsCard from './DeploymentEventsCard';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
  }),
}));

vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
  useHasStoredUserSetting: () => false,
}));

vi.mock('../../../components/AutoUpdateFetchKeyButton', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('button', {
        'data-testid': 'refresh',
        'data-setting-id': props.settingId,
        'data-default-delay': props.defaultAutoUpdateDelay,
        onClick: () =>
          props.onChange(new Date().toISOString(), { isAuto: false }),
      }),
  };
});

const HISTORY = {
  category: 'lifecycle',
  phase: 'deploying-provisioning',
  fromStatus: 'DEPLOYING',
  toStatus: 'DEPLOYING',
  result: 'SUCCESS',
  errorCode: null,
  attempts: 1,
  subSteps: [],
  createdAt: '2026-12-18T00:00:00Z',
  updatedAt: '2026-12-18T00:00:00Z',
};

let environment: RelayMockEnvironment;

const renderCard = () => {
  environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <Suspense fallback={null}>
          <DeploymentEventsCard deploymentId="deployment-0000" />
        </Suspense>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
};

// Resolves the next history request and returns the variables it carried.
const resolveNextHistoryQuery = async (
  edges: Array<{ node: Record<string, unknown> }>,
  count = edges.length,
) => {
  let variables: Record<string, any> = {};
  await waitFor(() => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe('DeploymentEventListQuery');
    variables = operation.request.variables;
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        DeploymentHistoryConnection: () => ({ count, edges }),
      }),
    );
  });
  return variables;
};

describe('DeploymentEventsCard (#12029)', () => {
  it('lists the deployment history newest first, with the kind as a label', async () => {
    renderCard();

    const variables = await resolveNextHistoryQuery([
      {
        node: {
          ...HISTORY,
          id: 'history-1',
          message: 'deploying-provisioning completed successfully',
        },
      },
      {
        node: {
          ...HISTORY,
          id: 'history-2',
          category: 'scaling',
          phase: 'check-replica-deployments',
          message: 'Replica count does not match',
        },
      },
    ]);

    expect(variables).toMatchObject({
      scope: { deploymentId: 'deployment-0000' },
      filter: null,
      orderBy: [{ field: 'UPDATED_AT', direction: 'DESC' }],
      limit: 10,
      offset: 0,
    });
    expect(
      await screen.findByText('deploying-provisioning completed successfully'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Replica count does not match'),
    ).toBeInTheDocument();
    expect(screen.getByText('deployment.Lifecycle')).toBeInTheDocument();
    expect(
      screen.getByText('deployment.events.CategoryScaling'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('refresh')).toHaveAttribute(
      'data-default-delay',
      '10000',
    );
  });

  it('searches the messages on the server', async () => {
    renderCard();
    await resolveNextHistoryQuery([
      { node: { ...HISTORY, id: 'history-1', message: 'first' } },
    ]);
    await screen.findByText('first');

    fireEvent.change(
      screen.getByRole('textbox', { name: 'deployment.events.SearchMessages' }),
      { target: { value: ' provision ' } },
    );

    const variables = await resolveNextHistoryQuery([
      { node: { ...HISTORY, id: 'history-3', message: 'provisioned' } },
    ]);
    expect(variables).toMatchObject({
      filter: { message: { iContains: 'provision' } },
      offset: 0,
    });
    expect(await screen.findByText('provisioned')).toBeInTheDocument();
  });

  it("shows a failed record's error code with its message, with no extra column", async () => {
    renderCard();
    await resolveNextHistoryQuery([
      {
        node: {
          ...HISTORY,
          id: 'history-5',
          result: 'FAILURE',
          errorCode: 'deployment_health_check_timeout',
          message: 'No replica passed the health check',
        },
      },
    ]);

    const code = await screen.findByText('deployment_health_check_timeout');
    expect(code.closest('td')).toBe(
      screen.getByText('No replica passed the health check').closest('td'),
    );
    expect(
      screen.queryByRole('columnheader', {
        name: 'comp:BAIDeploymentSchedulingHistoryNodes.ErrorCode',
      }),
    ).not.toBeInTheDocument();
  });

  it('sends a search from a later page as one request for its first page', async () => {
    renderCard();
    await resolveNextHistoryQuery(
      [{ node: { ...HISTORY, id: 'history-p1', message: 'p1' } }],
      30,
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Go to page 2' }),
    );
    expect(
      await resolveNextHistoryQuery(
        [{ node: { ...HISTORY, id: 'history-p2', message: 'p2' } }],
        30,
      ),
    ).toMatchObject({ offset: 10 });
    await screen.findByText('p2');
    const execute = vi.spyOn(environment, 'execute');
    // Let the page change settle before counting what typing sends.
    await new Promise((resolve) => setTimeout(resolve, 50));
    const sentBeforeTyping = execute.mock.calls.length;

    fireEvent.change(
      screen.getByRole('textbox', { name: 'deployment.events.SearchMessages' }),
      { target: { value: 'provision' } },
    );

    const variables = await resolveNextHistoryQuery([
      { node: { ...HISTORY, id: 'history-6', message: 'provisioned' } },
    ]);
    expect(variables).toMatchObject({
      filter: { message: { iContains: 'provision' } },
      offset: 0,
    });
    expect(
      execute.mock.calls
        .slice(sentBeforeTyping)
        .map(([{ operation }]) => operation.request.variables),
    ).toEqual([expect.objectContaining({ filter: variables.filter })]);
  });

  it('asks the server again when refreshed', async () => {
    renderCard();
    await resolveNextHistoryQuery([
      { node: { ...HISTORY, id: 'history-1', message: 'first' } },
    ]);
    await screen.findByText('first');

    fireEvent.click(screen.getByTestId('refresh'));

    await resolveNextHistoryQuery([
      { node: { ...HISTORY, id: 'history-4', message: 'after refresh' } },
    ]);
    expect(await screen.findByText('after refresh')).toBeInTheDocument();
  });
});
