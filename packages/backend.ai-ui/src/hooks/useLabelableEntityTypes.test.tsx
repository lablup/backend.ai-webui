import { useLabelableEntityTypes } from './useLabelableEntityTypes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { fetchQuery } from 'react-relay';

vi.mock('react-relay', () => ({
  fetchQuery: vi.fn(),
  graphql: () => ({}),
  useRelayEnvironment: () => ({}),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

describe('useLabelableEntityTypes', () => {
  it('reads the names from entityTypes.items', async () => {
    vi.mocked(fetchQuery).mockReturnValue({
      toPromise: () =>
        Promise.resolve({ entityTypes: { items: ['session', 'vfolder'] } }),
    } as never);

    const { result } = renderHook(() => useLabelableEntityTypes(), {
      wrapper,
    });

    expect(result.current.size).toBe(0);
    await waitFor(() => expect(result.current.has('session')).toBe(true));
    expect(result.current.has('vfolder')).toBe(true);
    expect(result.current.has('role')).toBe(false);
  });
});
