/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BAIDirectoryPickerModalQuery } from '../__generated__/BAIDirectoryPickerModalQuery.graphql';
import PolicyQuery, {
  type BAIProjectResourcePolicySelectQuery,
} from '../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import BAIRefreshFailureNotice from '../components/BAIRefreshFailureNotice';
import BAIDirectoryPickerModal, {
  BAIDirectoryPickerQuery,
} from '../components/baiClient/FileExplorer/BAIDirectoryPickerModal';
import useRefreshedLazyLoadQuery from '../hooks/useRefreshedLazyLoadQuery';
import { createMockVFolderFileClient } from '../tests/mockVFolderFileTree';
import { BackgroundRefreshEnvironment } from './BackgroundRefreshEnvironment';
import { BackgroundRefreshProvider } from './BackgroundRefreshProvider';
import { useIsRefreshFailed } from './useFailedRefresh';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import {
  loadQuery,
  useLazyLoadQuery,
  usePreloadedQuery,
  type PreloadedQuery,
} from 'react-relay';
import {
  createOperationDescriptor,
  fetchQuery,
  getRequest,
  Network,
  Observable,
  RecordSource,
  Store,
  type FetchPolicy,
  type GraphQLResponse,
} from 'relay-runtime';

const mockClient = createMockVFolderFileClient({ folder: { '.': [] } });
vi.mock(
  '../components/provider/BAIClientProvider/hooks/useConnectedBAIClient',
  () => ({ default: () => mockClient }),
);

type PolicyQueryType = BAIProjectResourcePolicySelectQuery;

const responseOf = (name: string) =>
  ({
    data: { project_resource_policies: [{ id: 'policy', name }] },
  }) as GraphQLResponse;

const setup = ({ kept }: { kept?: string } = {}) => {
  const requests: Array<
    Parameters<Parameters<typeof Observable.create<GraphQLResponse>>[0]>[0]
  > = [];
  const environment = new BackgroundRefreshEnvironment({
    network: Network.create(() =>
      Observable.create<GraphQLResponse>((sink) => {
        requests.push(sink);
      }),
    ),
    store: new Store(new RecordSource(), { gcReleaseBufferSize: 10 }),
  });
  if (kept) {
    const operation = createOperationDescriptor(getRequest(PolicyQuery), {});
    environment.retain(operation);
    environment.commitPayload(operation, {
      project_resource_policies: [{ id: 'policy', name: kept }],
    });
  }
  const last = () => requests[requests.length - 1];
  return {
    environment,
    user: userEvent.setup(),
    count: () => requests.length,
    fail: (error: unknown = new Error('Bad gateway')) =>
      act(async () => last().error(error as Error)),
    answer: (name: string) =>
      act(async () => {
        const sink = last();
        sink.next(responseOf(name));
        sink.complete();
      }),
  };
};

const Policy: React.FC<{
  fetchKey?: number;
  fetchPolicy?: FetchPolicy;
}> = ({ fetchKey, fetchPolicy = 'store-and-network' }) => {
  const [isSelected, setIsSelected] = useState(false);
  const { project_resource_policies } = useLazyLoadQuery<PolicyQueryType>(
    PolicyQuery,
    {},
    { fetchPolicy, fetchKey },
  );
  return (
    <button onClick={() => setIsSelected(true)}>
      {project_resource_policies?.[0]?.name}
      {isSelected ? ' selected' : ''}
    </button>
  );
};

const page = (
  environment: BackgroundRefreshEnvironment,
  children: React.ReactNode,
) => (
  <StrictMode>
    <BackgroundRefreshProvider environment={environment}>
      <ErrorBoundary fallback="page error">
        <BAIRefreshFailureNotice />
        <ErrorBoundary fallback="error">
          <Suspense fallback="loading">{children}</Suspense>
        </ErrorBoundary>
      </ErrorBoundary>
    </BackgroundRefreshProvider>
  </StrictMode>
);

const notices = () => screen.queryAllByTestId('refresh-failure-notice');
const retryButton = () => screen.getByRole('button', { name: 'Try again' });

describe('a failed background refresh', () => {
  it('keeps the content through later renders until a retry brings the new one', async () => {
    const { environment, user, count, fail, answer } = setup({ kept: 'old' });
    render(page(environment, <Policy />));
    expect(notices()).toHaveLength(0);

    await fail();
    expect(notices()[0]).toHaveTextContent('The previous content is shown.');
    expect(notices()[0]).toHaveAttribute('role', 'status');
    await user.click(screen.getByRole('button', { name: 'old' }));
    expect(screen.getByRole('button', { name: 'old selected' })).toBeVisible();
    expect(count()).toBe(1);

    await user.click(retryButton());
    expect(count()).toBe(2);
    await fail();
    expect(notices()).toHaveLength(1);
    expect(count()).toBe(2);

    await user.click(retryButton());
    await answer('new');
    expect(screen.getByRole('button', { name: 'new selected' })).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('clears by itself when the next automatic refresh succeeds', async () => {
    const { environment, fail, answer } = setup({ kept: 'old' });
    const view = render(page(environment, <Policy fetchKey={1} />));
    await fail();
    view.rerender(page(environment, <Policy fetchKey={2} />));
    expect(notices()).toHaveLength(1);
    await answer('new');
    expect(screen.getByRole('button', { name: 'new' })).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('goes with the component that shows the content', async () => {
    const { environment, fail } = setup({ kept: 'old' });
    const view = render(page(environment, <Policy />));
    await fail();
    expect(notices()).toHaveLength(1);
    await act(async () => view.rerender(page(environment, 'another page')));
    expect(notices()).toHaveLength(0);
  });

  it('is not carried over to the environment of another account', async () => {
    const first = setup({ kept: 'old' });
    const view = render(page(first.environment, <Policy />));
    await first.fail();
    expect(notices()).toHaveLength(1);
    const second = setup({ kept: 'theirs' });
    await act(async () => view.rerender(page(second.environment, <Policy />)));
    expect(notices()).toHaveLength(0);
  });

  it('does not count a request cancelled by leaving, or an aborted one', async () => {
    const { environment, fail } = setup({ kept: 'old' });
    const view = render(page(environment, <Policy />));
    view.unmount();
    await fail();
    render(page(environment, <Policy />));
    expect(notices()).toHaveLength(0);
    await fail(new DOMException('Aborted', 'AbortError'));
    expect(screen.getByRole('button', { name: 'old' })).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('is reported for a query loaded with loadQuery, without a second request', async () => {
    const { environment, count, fail } = setup({ kept: 'old' });
    const Preloaded = ({ r }: { r: PreloadedQuery<PolicyQueryType> }) =>
      usePreloadedQuery(PolicyQuery, r).project_resource_policies?.[0]?.name;
    const queryRef = loadQuery<PolicyQueryType>(
      environment,
      PolicyQuery,
      {},
      { fetchPolicy: 'store-and-network' },
    );
    const view = render(page(environment, <Preloaded r={queryRef} />));
    await fail();
    view.rerender(page(environment, <Preloaded r={queryRef} />));
    expect(screen.getByText('old')).toBeVisible();
    expect(notices()).toHaveLength(1);
    expect(count()).toBe(1);
  });

  it('is reported for useRefreshedLazyLoadQuery', async () => {
    const { environment, user, fail, answer } = setup();
    const Refreshed = () =>
      useRefreshedLazyLoadQuery<PolicyQueryType>(PolicyQuery, {})
        .project_resource_policies?.[0]?.name;
    const first = render(page(environment, <Refreshed />));
    await answer('old');
    first.unmount();
    render(page(environment, <Refreshed />));
    await fail();
    expect(screen.getByText('old')).toBeVisible();
    expect(notices()).toHaveLength(1);
    await user.click(retryButton());
    await answer('new');
    expect(screen.getByText('new')).toBeVisible();
    expect(notices()).toHaveLength(0);
  });
});

describe('errors that stay as they were', () => {
  it('shows the error of a first load', async () => {
    const { environment, fail } = setup();
    render(page(environment, <Policy />));
    expect(screen.getByText('loading')).toBeVisible();
    await fail();
    expect(screen.getByText('error')).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('shows the error of a network-only query with a kept result', async () => {
    const { environment, fail } = setup({ kept: 'old' });
    render(page(environment, <Policy fetchPolicy="network-only" />));
    await fail();
    expect(screen.getByText('error')).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it.each([
    ['a lost session', { name: 'AuthorizationError' }],
    ['a 403', { isError: true, statusCode: 403 }],
    ['a denial code', { statusCode: 400, error_code: 'user_auth_forbidden' }],
    [
      'a denied GraphQL response',
      { source: { errors: [{ extensions: { code: 'user_auth_forbidden' } }] } },
    ],
  ])('replaces the old content at once after %s', async (_name, fields) => {
    const { environment, fail } = setup({ kept: 'old' });
    render(page(environment, <Policy />));
    await fail(Object.assign(new Error('denied'), fields));
    expect(screen.getByText('error')).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('hands the page to its error boundary when the retry is denied', async () => {
    const { environment, user, fail } = setup({ kept: 'old' });
    render(page(environment, <Policy />));
    await fail();
    await user.click(retryButton());
    await fail(Object.assign(new Error(), { name: 'AuthorizationError' }));
    expect(screen.getByText('page error')).toBeVisible();
    expect(environment.hasFailedRefresh()).toBe(false);
  });

  it('shows the page again once its error boundary is reset', async () => {
    const { environment, user, fail } = setup({ kept: 'old' });
    // A header query: it stays mounted next to the page that is replaced.
    render(
      <BackgroundRefreshProvider environment={environment}>
        <Policy />
        <ErrorBoundary
          fallbackRender={({ resetErrorBoundary }) => (
            <button onClick={resetErrorBoundary}>Reset</button>
          )}
        >
          <BAIRefreshFailureNotice />
          page content
        </ErrorBoundary>
      </BackgroundRefreshProvider>,
    );
    await fail();
    await user.click(retryButton());
    await fail(Object.assign(new Error('denied'), { statusCode: 403 }));
    expect(screen.queryByText('page content')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('page content')).toBeVisible();
  });
});

describe('a request shared with a hook', () => {
  const fetchPolicies = (environment: BackgroundRefreshEnvironment) =>
    fetchQuery<PolicyQueryType>(environment, PolicyQuery, {}).toPromise();

  it.each(['hook', 'fetchQuery'])(
    'fails an imperative fetchQuery when the %s sent it',
    async (sender) => {
      const { environment, count, fail } = setup({ kept: 'old' });
      const outcome = vi.fn();
      const send = () =>
        fetchPolicies(environment).then(
          (data) => outcome('resolved', data),
          (error) => outcome('rejected', error.message),
        );
      if (sender === 'fetchQuery') send();
      render(page(environment, <Policy />));
      if (sender === 'hook') send();
      expect(count()).toBe(1);

      await fail();
      expect(outcome.mock.calls).toEqual([['rejected', 'Bad gateway']]);
      expect(screen.getByRole('button', { name: 'old' })).toBeVisible();
      expect(notices()).toHaveLength(1);
    },
  );

  it('shows the error in both when one of them had nothing to show', async () => {
    const { environment, count, fail } = setup({ kept: 'old' });
    render(
      page(
        environment,
        <>
          <ErrorBoundary fallback="first error">
            <Policy />
          </ErrorBoundary>
          <ErrorBoundary fallback="second error">
            <Suspense fallback="opening">
              <Policy fetchPolicy="network-only" />
            </Suspense>
          </ErrorBoundary>
        </>,
      ),
    );
    expect(screen.getByText('opening')).toBeVisible();
    expect(count()).toBe(1);
    await fail();
    expect(document.body).toHaveTextContent('first errorsecond error');
    expect(notices()).toHaveLength(0);
  });
});

describe('content that must not be shown old', () => {
  const Card: React.FC<{ fetchKey?: number }> = ({ fetchKey }) => {
    const { project_resource_policies } = useLazyLoadQuery<PolicyQueryType>(
      PolicyQuery,
      {},
      { fetchPolicy: 'store-and-network', fetchKey },
    );
    if (useIsRefreshFailed<PolicyQueryType>(PolicyQuery, {})) {
      return <BAIRefreshFailureNotice isContentHidden />;
    }
    return <p>card: {project_resource_policies?.[0]?.name}</p>;
  };

  it('is hidden, and comes back with the next success', async () => {
    const { environment, fail, answer } = setup({ kept: 'old' });
    const view = render(page(environment, <Card fetchKey={1} />));
    expect(screen.getByText('card: old')).toBeVisible();
    await fail();
    expect(screen.queryByText('card: old')).toBeNull();
    expect(notices()[1]).toHaveTextContent("Couldn't refresh this content.");
    view.rerender(page(environment, <Card fetchKey={2} />));
    await answer('new');
    expect(screen.getByText('card: new')).toBeVisible();
    expect(notices()).toHaveLength(0);
  });

  it('stays hidden when the retry in the card is denied', async () => {
    const { environment, user, fail } = setup({ kept: 'old' });
    render(page(environment, <Card />));
    await fail();
    await user.click(screen.getAllByRole('button', { name: 'Try again' })[1]);
    await fail(Object.assign(new Error('denied'), { statusCode: 403 }));
    expect(screen.queryByText('card: old')).toBeNull();
    expect(screen.getByText('error')).toBeVisible();
  });

  it('is hidden also where another component shows the same query', async () => {
    const { environment, fail } = setup({ kept: 'old' });
    render(
      page(
        environment,
        <>
          <Policy />
          <Card />
        </>,
      ),
    );
    await fail();
    expect(screen.getByRole('button', { name: 'old' })).toBeVisible();
    expect(screen.queryByText('card: old')).toBeNull();
  });

  it('is not shown as current when its request failed while the page was left', async () => {
    const { environment, count, fail } = setup({ kept: 'old' });
    const view = render(page(environment, <Card />));
    await act(async () => view.rerender(page(environment, 'another page')));
    await fail();
    await act(async () => view.rerender(page(environment, <Card />)));
    if (count() > 1) await fail();
    expect(screen.queryByText('card: old')).toBeNull();
    expect(notices()).not.toHaveLength(0);
  });

  it('is hidden when useRefreshedLazyLoadQuery is denied', async () => {
    const { environment, user, answer, fail } = setup();
    const Refreshed = () => {
      const data = useRefreshedLazyLoadQuery<PolicyQueryType>(PolicyQuery, {});
      return useIsRefreshFailed<PolicyQueryType>(PolicyQuery, {})
        ? 'unknown'
        : data.project_resource_policies?.[0]?.name;
    };
    const first = render(page(environment, <Refreshed />));
    await answer('old');
    first.unmount();
    render(page(environment, <Refreshed />));
    expect(screen.getByText('old')).toBeVisible();
    await fail(Object.assign(new Error('denied'), { statusCode: 403 }));
    expect(screen.getByText('unknown')).toBeVisible();

    // The form around the value must not be replaced by an error.
    await user.click(retryButton());
    await fail(Object.assign(new Error('denied'), { statusCode: 403 }));
    expect(screen.getByText('unknown')).toBeVisible();
    expect(notices()).toHaveLength(1);
  });
});

it('tells a component that its own value is old', async () => {
  const { environment, fail, user, answer } = setup({ kept: 'old' });
  const Permission = () => {
    useLazyLoadQuery<PolicyQueryType>(
      PolicyQuery,
      {},
      { fetchPolicy: 'store-and-network' },
    );
    return useIsRefreshFailed<PolicyQueryType>(PolicyQuery, {})
      ? 'unknown'
      : 'allowed';
  };
  render(page(environment, <Permission />));
  expect(screen.getByText('allowed')).toBeVisible();
  await fail();
  expect(screen.getByText('unknown')).toBeVisible();
  await user.click(retryButton());
  await answer('new');
  expect(screen.getByText('allowed')).toBeVisible();
});

it('turns off the directory picker actions whose permission is old', async () => {
  const requests: Array<{ error: (error: Error) => void }> = [];
  const environment = new BackgroundRefreshEnvironment({
    network: Network.create(() =>
      Observable.create<GraphQLResponse>((sink) => {
        requests.push(sink);
      }),
    ),
    store: new Store(new RecordSource(), { gcReleaseBufferSize: 10 }),
  });
  const variables = { vfolderId: 'folder' };
  const operation = createOperationDescriptor(
    getRequest(BAIDirectoryPickerQuery),
    variables,
  );
  environment.retain(operation);
  environment.commitPayload(operation, {
    vfolderV2: {
      id: 'folder',
      host: 'local',
      metadata: { name: 'my-folder' },
      permissions: ['UPDATE'],
    },
    myStorageHostPermissions: {
      items: [{ host: 'local', permissions: ['CREATE_VFOLDER'] }],
    },
  });
  const queryRef = loadQuery<BAIDirectoryPickerModalQuery>(
    environment,
    BAIDirectoryPickerQuery,
    variables,
    { fetchPolicy: 'store-and-network' },
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BackgroundRefreshProvider environment={environment}>
        <Suspense fallback="loading">
          <BAIDirectoryPickerModal
            isOpen
            vfolderUuid="folder"
            queryRef={queryRef}
            onRequestClose={vi.fn()}
          />
        </Suspense>
      </BackgroundRefreshProvider>
    </QueryClientProvider>,
  );
  const create = await screen.findByRole('button', { name: 'Create Folder' });
  expect(create).not.toHaveAttribute('aria-disabled', 'true');
  await act(async () => requests[0].error(new Error('Bad gateway')));
  expect(create).toHaveAttribute('aria-disabled', 'true');
});
