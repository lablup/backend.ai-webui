import {
  MY_SESSION_EXPORT_FIELDS,
  resolveCSVExportRoute,
  useCSVExport,
} from './useCSVExport';
import {
  QueryClient,
  QueryClientProvider,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import React, { Suspense } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('./backendai', () => ({
  useCurrentUserRole: () => currentUserRole,
}));

vi.mock('backend.ai-ui', async () => ({
  ...(await vi.importActual<
    typeof import('../../../packages/backend.ai-ui/src/helper/reactQueryAlias')
  >('../../../packages/backend.ai-ui/src/helper/reactQueryAlias')),
  useBAISignedRequestWithPromise: () => baiRequest,
  useErrorMessageResolver: () => ({
    getErrorMessage: (_err: unknown, fallback: string) => fallback,
  }),
}));

vi.mock('../helper/csv-util', () => ({
  downloadCSV: (...args: Array<unknown>) => downloadCSVMock(...args),
}));

let currentUserRole: string | undefined;
const baiRequest = vi.fn();
const downloadCSVMock = vi.fn();

const FALLBACK = 'suspended';

const renderInApp = <T>(callback: () => T) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook(callback, {
    wrapper: ({ children }: { children: React.ReactNode }) =>
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        React.createElement(Suspense, { fallback: FALLBACK }, children),
      ),
  });
};

const resolve = (
  overrides: Partial<Parameters<typeof resolveCSVExportRoute>[0]> = {},
) =>
  resolveCSVExportRoute({
    nodeKey: 'sessions',
    scope: 'admin',
    userRole: 'user',
    ...overrides,
  });

describe('resolveCSVExportRoute', () => {
  it('keeps a superadmin on the admin route regardless of the requested scope', () => {
    expect(resolve({ userRole: 'superadmin' })).toBe('admin');
    expect(resolve({ userRole: 'superadmin', scope: 'my' })).toBe('admin');
    expect(resolve({ userRole: 'superadmin', nodeKey: 'users' })).toBe('admin');
  });

  it('routes a non-superadmin asking for the personal scope to the my route', () => {
    expect(resolve({ scope: 'my' })).toBe('my');
    expect(resolve({ scope: 'my', userRole: 'admin' })).toBe('my');
  });

  it('gives a non-superadmin no route without the personal scope', () => {
    expect(resolve({ userRole: 'admin' })).toBe('none');
    expect(resolve({ userRole: undefined })).toBe('none');
  });

  it('offers the personal scope for sessions only', () => {
    expect(resolve({ scope: 'my', nodeKey: 'users' })).toBe('none');
    expect(resolve({ scope: 'my', nodeKey: 'audit-logs' })).toBe('none');
  });
});

describe('useCSVExport', () => {
  beforeEach(() => {
    currentUserRole = 'user';
    baiRequest.mockReset();
    baiRequest.mockImplementation(({ method }: { method: string }) =>
      method === 'GET'
        ? Promise.resolve({ report: { fields: [{ key: 'id' }] } })
        : Promise.resolve('id,name\n1,a\n'),
    );
    downloadCSVMock.mockReset();
  });

  it('posts a non-superadmin personal export to the my route and never issues the report GET', async () => {
    const { result } = renderInApp(() =>
      useCSVExport('sessions', { scope: 'my' }),
    );

    expect(result.current.supportedFields).toEqual(MY_SESSION_EXPORT_FIELDS);
    expect(baiRequest).not.toHaveBeenCalled();

    const filter = { status: ['TERMINATED', 'CANCELLED'] };
    await act(async () => {
      await result.current.exportCSV(['id', 'name'], filter);
    });

    expect(baiRequest).toHaveBeenCalledTimes(1);
    expect(baiRequest).toHaveBeenCalledWith({
      method: 'POST',
      url: '/v2/export/sessions/my/csv',
      body: { fields: ['id', 'name'], filter },
    });
    expect(downloadCSVMock).toHaveBeenCalledTimes(1);
  });

  it('keeps a superadmin on the admin report GET and the admin export POST', async () => {
    currentUserRole = 'superadmin';
    const { result } = renderInApp(() =>
      useCSVExport('sessions', { scope: 'my' }),
    );

    expect(baiRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: '/export/reports/sessions',
    });

    baiRequest.mockClear();
    await act(async () => {
      await result.current.exportCSV(['id']);
    });

    expect(baiRequest).toHaveBeenCalledWith({
      method: 'POST',
      url: '/export/sessions/csv',
      body: { fields: ['id'] },
    });
  });

  it('does not suspend the page while the report is on its way', async () => {
    currentUserRole = 'superadmin';
    const report = Promise.withResolvers<unknown>();
    baiRequest.mockReturnValue(report.promise);
    const { result } = renderInApp(() => useCSVExport('projects'));

    expect(result.current.supportedFields).toEqual([]);

    await act(async () => {
      report.resolve({ report: { fields: [{ key: 'id' }, { key: 'name' }] } });
    });
    await waitFor(() =>
      expect(result.current.supportedFields).toEqual(['id', 'name']),
    );
  });

  it('requests the report once, together with a list that suspends the same component', async () => {
    currentUserRole = 'superadmin';
    const report = Promise.withResolvers<unknown>();
    baiRequest.mockReturnValue(report.promise);
    const list = Promise.withResolvers<string>();
    const requestList = vi.fn(() => list.promise);
    const { result } = renderInApp(() => {
      const { supportedFields } = useCSVExport('projects');
      const { data } = useSuspenseQuery({
        queryKey: ['list'],
        queryFn: requestList,
      });
      return { supportedFields, list: data };
    });

    // Neither has answered: the page is still suspended, both are on their way.
    expect(result.current).toBeNull();
    expect(requestList).toHaveBeenCalledTimes(1);
    expect(baiRequest).toHaveBeenCalledTimes(1);

    await act(async () => {
      report.resolve({ report: { fields: [{ key: 'id' }] } });
      list.resolve('rows');
    });
    await waitFor(() =>
      expect(result.current).toEqual({ supportedFields: ['id'], list: 'rows' }),
    );
    expect(baiRequest).toHaveBeenCalledTimes(1);
  });

  it('passes a failed report to the error boundary', async () => {
    currentUserRole = 'superadmin';
    baiRequest.mockRejectedValue(new Error('report failed'));
    const onCaught = vi.fn();
    class Boundary extends React.Component<{ children: React.ReactNode }> {
      state = { failed: false };
      static getDerivedStateFromError() {
        return { failed: true };
      }
      componentDidCatch(error: Error) {
        onCaught(error.message);
      }
      render() {
        return this.state.failed ? null : this.props.children;
      }
    }
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    renderHook(() => useCSVExport('projects'), {
      wrapper: ({ children }: { children: React.ReactNode }) =>
        React.createElement(
          QueryClientProvider,
          { client: queryClient },
          React.createElement(Boundary, null, children),
        ),
    });

    await waitFor(() => expect(onCaught).toHaveBeenCalledWith('report failed'));
    consoleError.mockRestore();
  });
});
