/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/resizeObserver.mock.js';
import ConfigurationsSettingList from './ConfigurationsSettingList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { knownAcceleratorResourceSlotNames } from 'backend.ai-ui';
import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../app-shim', () => ({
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
vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    get_resource_slots: getResourceSlots,
    setting: { get: getSetting, set: setSetting },
  }),
}));

const scheduler = vi.hoisted(() => ({ close: () => {} }));
vi.mock('./OverlayNetworkSettingModal', () => ({ default: () => null }));
vi.mock('./SchedulerSettingModal', () => ({
  default: (props: { open?: boolean; onRequestClose: () => void }) => {
    scheduler.close = props.onRequestClose;
    return props.open ? <div role="dialog" /> : null;
  },
}));
vi.mock('./OpenIDConnectSettingModal', () => ({ default: () => null }));

// Mirrors the tab in WebUISettingsPage: Suspense outside an error boundary.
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

  // A slot added to the known list without a row here fails this, as Gaudi 2 and n300 did.
  it('shows one checked row for every known accelerator slot', async () => {
    getResourceSlots.mockResolvedValue(
      Object.fromEntries(
        knownAcceleratorResourceSlotNames.map((slotName) => [
          slotName,
          'count',
        ]),
      ),
    );
    renderTab();

    await findCheckbox('ROCMGPUSupport');
    const checkboxes = ['settings-plugins', 'settings-enterprise'].flatMap(
      (groupId) => within(screen.getByTestId(groupId)).getAllByRole('checkbox'),
    );
    expect(checkboxes).toHaveLength(knownAcceleratorResourceSlotNames.length);
    for (const checkbox of checkboxes) expect(checkbox).toBeChecked();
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

  // A save that ends after the dialog was cancelled reports the close again (#11799).
  it('keeps the scheduler dialog closed when it reports the close twice', async () => {
    getResourceSlots.mockResolvedValue({});
    renderTab();
    const [, schedulerButton] = await screen.findAllByRole('button', {
      name: 'settings.Config',
    });
    fireEvent.click(schedulerButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const { close } = scheduler;

    act(close);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(close);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
