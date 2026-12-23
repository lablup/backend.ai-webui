/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import AuditLogList from './AuditLogList';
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
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => 'user',
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me', email: 'me@example.com' }],
}));
vi.mock('../../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ generateFolderPath: () => '' }),
}));
vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

const renderList = (searchParams: string) => {
  const environment = createMockEnvironment();
  const requests: Record<string, any> = {};
  const resolve = (operation: any) => {
    requests[operation.request.node.params.name] = operation.request.variables;
    return MockPayloadGenerator.generate(operation, {
      AuditLogPage: () => ({
        totalCount: 1,
        items: [
          {
            id: 'log-1',
            createdAt: '2026-12-23T09:00:00Z',
            actionName: 'create_session',
            status: 'SUCCESS',
            description: 'Success',
            requestId: 'request-1',
            entityType: 'session',
            entityId: SESSION_ID,
            triggeredBy: ACTOR_ID,
          },
        ],
      }),
      Session: () => ({ entityId: SESSION_ID, name: 'my-session' }),
      User: () => ({ entityId: ACTOR_ID, email: 'actor@example.com' }),
    });
  };
  // One resolver per request (list, actors, target names). Each needs its own
  // function: the mock drops every queued copy of the one it used.
  _.times(10, () =>
    environment.mock.queueOperationResolver((operation) => resolve(operation)),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <NuqsTestingAdapter searchParams={searchParams} hasMemory>
          <Suspense fallback="loading">
            <AuditLogList project={{ id: PROJECT_ID, name: 'default' }} />
          </Suspense>
        </NuqsTestingAdapter>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  return requests;
};

describe('AuditLogList', () => {
  it('asks the project for the last 24 hours by default', async () => {
    const requests = renderList('');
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
    const requests = renderList(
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
});
