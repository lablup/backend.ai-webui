import useReloadEntityLabels from './useReloadEntityLabels';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const message = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('../../app-shim', () => ({ App: { useApp: () => ({ message }) } }));

const reload = () => {
  const environment = createMockEnvironment();
  const { result } = renderHook(() => useReloadEntityLabels(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <RelayEnvironmentProvider environment={environment}>
        {children}
      </RelayEnvironmentProvider>
    ),
  });
  act(() => result.current('row-1'));
  return environment;
};

describe('useReloadEntityLabels', () => {
  beforeEach(() => message.error.mockClear());

  it.each([
    [
      'the labels field fails and nulls the node',
      (environment: ReturnType<typeof createMockEnvironment>) =>
        environment.mock.resolveMostRecentOperation({
          data: { node: null },
          errors: [{ message: 'denied', path: ['node', 'entityLabels'] }],
        } as never),
    ],
    [
      'the request fails',
      (environment: ReturnType<typeof createMockEnvironment>) =>
        environment.mock.rejectMostRecentOperation(new Error('offline')),
    ],
  ])('tells the user when %s', (_name, fail) => {
    const environment = reload();

    act(() => {
      fail(environment);
    });

    expect(message.error).toHaveBeenCalledWith('Failed to load data.');
  });

  it('stays quiet for a row that is gone', () => {
    const environment = reload();

    act(() => {
      environment.mock.resolveMostRecentOperation({ data: { node: null } });
    });

    expect(message.error).not.toHaveBeenCalled();
  });
});
