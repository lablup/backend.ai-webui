/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import ConfigurationsSettingList from './ConfigurationsSettingList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../app-shim', () => ({
  App: {
    useApp: () => ({
      modal: { error: vi.fn(), confirm: vi.fn() },
      message: { success: vi.fn(), error: vi.fn() },
    }),
  },
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({
    xs: true,
    sm: true,
    md: true,
    lg: true,
    xl: true,
  }),
}));

const getResourceSlots = vi.fn();
const getSetting = vi.fn();
const setSetting = vi.fn();
vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    get_resource_slots: getResourceSlots,
    setting: { get: getSetting, set: setSetting },
  }),
}));

vi.mock('./OverlayNetworkSettingModal', () => ({ default: () => null }));
vi.mock('./SchedulerSettingModal', () => ({ default: () => null }));

// Mirrors the tab in ConfigurationsPage: Suspense outside an error boundary.
const Tab = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<span>loading</span>}>
    <ErrorBoundary fallback={<span>tab error</span>}>{children}</ErrorBoundary>
  </Suspense>
);

const renderTab = () =>
  render(
    <MemoryRouter>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <Tab>
          <ConfigurationsSettingList />
        </Tab>
      </QueryClientProvider>
    </MemoryRouter>,
  );

const findCheckbox = (title: string) =>
  screen.findByRole('checkbox', { name: new RegExp(`settings\\.${title}`) });

describe('ConfigurationsSettingList', () => {
  beforeEach(() => {
    getResourceSlots.mockReset();
    getSetting.mockReset();
    getSetting.mockResolvedValue({ result: 'tag' });
    setSetting.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('checks the rows whose slots the manager reports', async () => {
    getResourceSlots.mockResolvedValue({ 'rocm.device': 'count' });
    renderTab();

    expect(await findCheckbox('ROCMGPUSupport')).toBeChecked();
    expect(await findCheckbox('TPU$')).not.toBeChecked();
  });

  it('checks the Gaudi 2 row when the manager reports its slot', async () => {
    getResourceSlots.mockResolvedValue({ 'gaudi2.device': 'count' });
    renderTab();

    expect(await findCheckbox('Gaudi2Support')).toBeChecked();
  });

  it('hands a failed slot read to the tab boundary instead of unchecked rows', async () => {
    getResourceSlots.mockRejectedValue(new Error('500'));
    renderTab();

    expect(await screen.findByText('tab error')).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('hands a failed image pull rule read to the tab boundary', async () => {
    getResourceSlots.mockResolvedValue({});
    getSetting.mockRejectedValue(new Error('500'));
    renderTab();

    expect(await screen.findByText('tab error')).toBeVisible();
  });

  it('shows a saved image pull rule without reading it again', async () => {
    getResourceSlots.mockResolvedValue({});
    setSetting.mockResolvedValue({ result: 'ok' });
    renderTab();

    const select = await screen.findByRole('combobox', {
      name: 'settings.ImagePullBehavior',
    });
    expect(select).toHaveTextContent('settings.image.Tag');
    fireEvent.click(select);
    fireEvent.click(
      await screen.findByRole('option', { name: 'settings.image.None' }),
    );

    expect(setSetting).toHaveBeenCalledWith('docker/image/auto_pull', 'none');
    await vi.waitFor(() =>
      expect(select).toHaveTextContent('settings.image.None'),
    );
    expect(getSetting).toHaveBeenCalledTimes(1);
  });
});
