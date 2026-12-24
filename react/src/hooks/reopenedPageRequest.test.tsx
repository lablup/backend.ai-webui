/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { reopenedPageRequestTestQuery } from '../__generated__/reopenedPageRequestTestQuery.graphql';
import '@testing-library/jest-dom';
import { act, render } from '@testing-library/react';
import { atom, useAtomValue } from 'jotai';
import { type ReactNode, StrictMode, Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const suffixAtom = atom('!');

// A page that reads an atom and requests its list in one component.
const Page = () => {
  const suffix = useAtomValue(suffixAtom);
  const { user } = useLazyLoadQuery<reopenedPageRequestTestQuery>(
    graphql`
      query reopenedPageRequestTestQuery {
        user {
          id
          email
        }
      }
    `,
    {},
    { fetchPolicy: 'store-and-network' },
  );
  return `${user?.email}${suffix}`;
};

const answerWith = (email: string) => ({
  data: { user: { id: 'VXNlck5vZGU6MQ==', email } },
});

describe.each([
  ['', ({ children }: { children: ReactNode }) => children],
  [' in StrictMode', StrictMode],
])('a page opened again%s', (_name, Mode) => {
  it('shows the last list and requests it once more', async () => {
    const environment = createMockEnvironment();
    const appWith = (page: ReactNode) => (
      <Mode>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback="loading">{page}</Suspense>
        </RelayEnvironmentProvider>
      </Mode>
    );
    const { rerender } = render(appWith(<Page />));
    expect(environment.mock.getAllOperations()).toHaveLength(1);
    await act(async () => {
      environment.mock.resolveMostRecentOperation(answerWith('old'));
    });
    expect(document.body).toHaveTextContent('old!');

    rerender(appWith(null));
    rerender(appWith(<Page />));

    expect(document.body).toHaveTextContent('old!');
    expect(environment.mock.getAllOperations()).toHaveLength(1);

    await act(async () => {
      environment.mock.resolveMostRecentOperation(answerWith('new'));
    });
    expect(document.body).toHaveTextContent('new!');
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
