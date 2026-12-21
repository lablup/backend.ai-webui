/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/resizeObserver.mock.js';
import ConfigurationsSettingList from './ConfigurationsSettingList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { knownAcceleratorResourceSlotNames } from 'backend.ai-ui';
import { Suspense, useEffect, useRef, type ReactNode } from 'react';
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

// The slot types come from `publicResourceSlotTypes` through `fetchQuery`.
const getResourceSlots = vi.fn();
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useRelayEnvironment: () => ({}),
}));
vi.mock('relay-runtime', async (importOriginal) => ({
  ...(await importOriginal<typeof import('relay-runtime')>()),
  fetchQuery: () => ({
    toPromise: async () => ({
      publicResourceSlotTypes: {
        items: Object.entries(
          (await getResourceSlots()) as Record<string, string>,
        ).map(([slotName, slotType]) => ({
          slotName,
          slotType: slotType.toUpperCase(),
        })),
      },
    }),
  }),
}));

// Renders only while `open` and reports the close through `afterClose`, as
// the real modal does; the input keeps state to show a remount.
vi.mock('./SchedulerSettingModal', () => ({
  default: function SchedulerSettingModal({
    open,
    afterClose,
  }: {
    open?: boolean;
    afterClose?: () => void;
  }) {
    const wasOpen = useRef(open);
    useEffect(() => {
      if (wasOpen.current && !open) afterClose?.();
      wasOpen.current = open;
    }, [open, afterClose]);
    return open ? (
      <div role="dialog">
        scheduler modal
        <input aria-label="retries" />
      </div>
    ) : null;
  },
}));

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

  it('shows unchecked rows when the slot read is refused', async () => {
    // A v2 resolver error answers HTTP 200 with errors[] and null data;
    // Relay throws "No data returned" and keeps the errors on `source`.
    getResourceSlots.mockRejectedValue(
      Object.assign(new Error('No data returned for operation'), {
        source: {
          data: null,
          errors: [
            {
              message: 'forbidden',
              extensions: { code: 'resource-slot-type_search_forbidden' },
            },
          ],
        },
      }),
    );
    renderTab();

    expect(await findCheckbox('ROCMGPUSupport')).not.toBeChecked();
    expect(screen.queryByText('tab error')).not.toBeInTheDocument();
  });

  it('hands any other failed slot read to the tab boundary', async () => {
    getResourceSlots.mockRejectedValue(new Error('500'));
    renderTab();

    expect(await screen.findByText('tab error')).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('shows only the scheduler setting in the general group', async () => {
    getResourceSlots.mockResolvedValue({});
    renderTab();

    await findCheckbox('ROCMGPUSupport');
    const general = within(screen.getByTestId('settings-general'));
    expect(general.getByText('settings.Scheduler')).toBeVisible();
    expect(general.queryByText('settings.ImagePullBehavior')).toBeNull();
    expect(general.queryByText('settings.OverlayNetwork')).toBeNull();
    expect(screen.queryByTestId('settings-sso')).toBeNull();
  });

  it('opens the scheduler modal from the Config button', async () => {
    getResourceSlots.mockResolvedValue({});
    renderTab();

    await findCheckbox('ROCMGPUSupport');
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'settings.Config' }));
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'scheduler modal',
    );
  });

  it('unmounts the scheduler modal after close and mounts it fresh on reopen', async () => {
    getResourceSlots.mockResolvedValue({});
    renderTab();

    await findCheckbox('ROCMGPUSupport');
    const config = () =>
      screen.getByRole('button', { name: 'settings.Config' });
    fireEvent.click(config());
    fireEvent.change(await screen.findByRole('textbox', { name: 'retries' }), {
      target: { value: '7' },
    });

    fireEvent.click(config());
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(config());
    expect(await screen.findByRole('textbox', { name: 'retries' })).toHaveValue(
      '',
    );
  });
});
