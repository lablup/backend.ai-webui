/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import { AUDIT_ENTITY_TYPES } from '../../../components/DashboardPanels/superadminCards/superadminCardData';
import AuditLogList from './AuditLogList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as _ from 'lodash-es';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const PROJECT_ID = '11111111-1111-4111-8111-111111111111';
const ACTOR_ID = '22222222-2222-4222-8222-222222222222';
const SESSION_ID = '33333333-3333-4333-8333-333333333333';
const DEPLOYMENT_ID = '44444444-4444-4444-8444-444444444444';
const FOLDER_ID = '55555555-5555-4555-8555-555555555555';
const LOG_ID = 'log-1';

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
let mockRole = 'user';
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => mockRole,
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me', email: 'me@example.com' }],
}));
vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
  default: ({ onChange }: { onChange: (key: string) => void }) => (
    <button type="button" onClick={() => onChange('next')}>
      refresh
    </button>
  ),
}));

const LOG = {
  id: LOG_ID,
  createdAt: '2026-12-23T09:00:00Z',
  actionName: 'create_session',
  status: 'SUCCESS',
  description: 'Success',
  requestId: 'request-1',
  entityType: 'session',
  entityId: SESSION_ID,
  triggeredBy: ACTOR_ID,
};

const renderList = (
  searchParams: string,
  {
    isAdmin = false,
    totalCount = 1,
    items = [LOG],
    isFirstSearchRejected = false,
  }: {
    isAdmin?: boolean;
    totalCount?: number;
    items?: Array<typeof LOG>;
    isFirstSearchRejected?: boolean;
  } = {},
) => {
  mockRole = isAdmin ? 'superadmin' : 'user';
  const onUrlUpdate = vi.fn();
  const environment = createMockEnvironment();
  const requests: Record<string, any> = {};
  let searchCount = 0;
  const resolve = (operation: any) => {
    requests[operation.request.node.params.name] = operation.request.variables;
    if (
      operation.request.node.params.name ===
        'useScopedAuditLogUserEmailsQuery' &&
      ++searchCount === 1 &&
      isFirstSearchRejected
    ) {
      return { data: null, errors: [{ message: 'Forbidden' }], extensions: {} };
    }
    return MockPayloadGenerator.generate(operation, {
      AuditLogPage: () => ({ totalCount, items }),
      Session: () => ({ entityId: SESSION_ID, name: 'my-session' }),
      Deployment: () => ({ entityId: DEPLOYMENT_ID, name: 'my-deployment' }),
      VFolder: () => ({ entityId: FOLDER_ID, name: 'my-folder' }),
      User: () => ({ entityId: ACTOR_ID, email: 'actor@example.com' }),
    });
  };
  // One resolver per request (list, actors, target names). Each needs its own
  // function: the mock drops every queued copy of the one it used.
  _.times(10, () =>
    environment.mock.queueOperationResolver((operation) => resolve(operation)),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <NuqsTestingAdapter
            searchParams={searchParams}
            onUrlUpdate={onUrlUpdate}
            hasMemory
          >
            <Suspense fallback="loading">
              <AuditLogList
                project={isAdmin ? null : { id: PROJECT_ID, name: 'default' }}
              />
            </Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  const lastUrl = (): URLSearchParams =>
    onUrlUpdate.mock.lastCall?.[0].searchParams;
  return { requests, lastUrl };
};

describe('AuditLogList', () => {
  it('asks a refused actor search again on refresh', async () => {
    renderList('', { isFirstSearchRejected: true });
    expect(await screen.findByText(ACTOR_ID)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));

    expect(await screen.findByText('actor@example.com')).toBeInTheDocument();
  });

  it('asks the project for the last 24 hours by default', async () => {
    const { requests } = renderList('');
    await screen.findByText('actor@example.com');
    const variables = requests.AuditLogListProjectQuery;
    expect(variables.target).toEqual({
      entity: { type: 'project', id: PROJECT_ID },
    });
    const [after, before] = variables.filter.AND;
    const span =
      Date.parse(before.createdAt.before) - Date.parse(after.createdAt.after);
    expect(Math.round(span / 3_600_000)).toBe(24);
    expect(variables.filter).not.toHaveProperty('triggeredBy');
  });

  it('turns the conditions and the page of the URL into variables', async () => {
    const { requests } = renderList(
      `?range=now-1h&actor=${ACTOR_ID}&action=create_session&type=session&result=ERROR&current=2`,
    );
    await screen.findByText('actor@example.com');
    expect(requests.AuditLogListProjectQuery).toMatchObject({
      offset: 10,
      filter: {
        triggeredBy: { equals: ACTOR_ID },
        actionName: { equals: 'create_session' },
        entityType: { equals: 'session' },
        status: { equals: 'ERROR' },
      },
    });
  });

  it('offers each target type once, deployment included', async () => {
    renderList('');
    await screen.findByText('actor@example.com');
    const select = screen.getByRole('button', {
      name: /^auditLog\.TargetType/,
      hidden: true,
    });
    await userEvent.click(select);
    const options = within(
      document.getElementById(select.getAttribute('aria-controls')!)!,
    ).getAllByRole('option', { hidden: true });
    expect(options.map((option) => option.textContent)).toEqual(
      AUDIT_ENTITY_TYPES.map((type) => `rbac.types.${type.toUpperCase()}`),
    );
  });

  it('opens the detail of a row with the request id and the target link', async () => {
    renderList('');
    await userEvent.click(await screen.findByText('actor@example.com'));
    const dialog = await screen.findByRole('dialog', {
      name: 'auditLog.Detail',
    });
    expect(within(dialog).getByText('request-1')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('link', { name: 'my-session' }),
    ).toHaveAttribute('href', expect.stringContaining(SESSION_ID));
  });

  it('closes the detail when the page changes', async () => {
    const { lastUrl } = renderList(`?auditLog=${LOG_ID}`, { totalCount: 25 });
    const dialog = await screen.findByRole('dialog', {
      name: 'auditLog.Detail',
    });
    expect(dialog).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: /next/i, hidden: true }),
    );
    await vi.waitFor(() => expect(lastUrl().get('current')).toBe('2'));
    expect(lastUrl().has('auditLog')).toBe(false);
  });

  it('closes the detail when a condition changes', async () => {
    const { lastUrl } = renderList(`?auditLog=${LOG_ID}`);
    await screen.findByRole('dialog', { name: 'auditLog.Detail' });
    await userEvent.click(
      screen.getByRole('button', { name: /^auditLog\.Result/, hidden: true }),
    );
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'auditLog.ResultFailed',
        hidden: true,
      }),
    );
    await vi.waitFor(() => expect(lastUrl().get('result')).toBe('ERROR'));
    expect(lastUrl().has('auditLog')).toBe(false);
  });

  it('ignores a result and an actor the server would reject', async () => {
    const { requests } = renderList('?result=FOO&actor=nobody');
    await screen.findByText('actor@example.com');
    const { filter } = requests.AuditLogListProjectQuery;
    expect(filter).not.toHaveProperty('status');
    expect(filter).not.toHaveProperty('triggeredBy');
  });

  it.each([
    [false, '/project/default/admin/deployments/'],
    [true, '/admin/deployments/'],
  ])(
    'links deployments and folders (admin screen: %s)',
    async (isAdmin, deploymentPath) => {
      renderList('', {
        isAdmin,
        totalCount: 2,
        items: [
          {
            ...LOG,
            id: 'log-d',
            entityType: 'deployment',
            entityId: DEPLOYMENT_ID,
          },
          { ...LOG, id: 'log-f', entityType: 'vfolder', entityId: FOLDER_ID },
        ],
      });
      expect(
        await screen.findByRole('link', { name: 'my-deployment' }),
      ).toHaveAttribute('href', `${deploymentPath}${DEPLOYMENT_ID}`);
      expect(screen.getByRole('link', { name: 'my-folder' })).toHaveAttribute(
        'href',
        `/?folder=${FOLDER_ID}`,
      );
    },
  );
});
