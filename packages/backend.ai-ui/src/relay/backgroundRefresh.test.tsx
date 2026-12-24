/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PolicyQuery, {
  type BAIProjectResourcePolicySelectQuery,
} from '../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import BAIRefreshFailureNotice from '../components/BAIRefreshFailureNotice';
import BAIRefreshRegion from '../components/BAIRefreshRegion';
import useRefreshedLazyLoadQuery from '../hooks/useRefreshedLazyLoadQuery';
import { BackgroundRefreshEnvironment } from './BackgroundRefreshEnvironment';
import { BackgroundRefreshProvider } from './BackgroundRefreshProvider';
import { useIsRefreshFailed } from './useFailedRefresh';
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

describe('BAIRefreshRegion', () => {
  it('shows one notice of its own for several failures', async () => {
    const { environment, fail } = setup({ kept: 'old' });
    render(
      page(
        environment,
        <section aria-label="region">
          <BAIRefreshRegion>
            <Policy />
            <Policy />
          </BAIRefreshRegion>
        </section>,
      ),
    );
    await fail();
    expect(notices()).toHaveLength(1);
    expect(screen.getByRole('region')).toContainElement(notices()[0]);
  });

  it('hides content that must not be shown old, and brings the new one', async () => {
    const { environment, fail, answer } = setup({ kept: 'old' });
    const card = (fetchKey: number) =>
      page(
        environment,
        <BAIRefreshRegion hidesOldContent>
          <Policy fetchKey={fetchKey} />
        </BAIRefreshRegion>,
      );
    const view = render(card(1));
    expect(screen.getByText('old')).toBeVisible();
    await fail();
    expect(screen.getByText('old')).not.toBeVisible();
    expect(notices()[0]).toHaveTextContent("Couldn't refresh this content.");
    view.rerender(card(2));
    await answer('new');
    expect(screen.getByText('new')).toBeVisible();
    expect(notices()).toHaveLength(0);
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
