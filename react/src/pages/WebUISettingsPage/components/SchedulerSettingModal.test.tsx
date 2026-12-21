/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import SchedulerSettingModal from './SchedulerSettingModal';
import { act, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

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

describe('SchedulerSettingModal', () => {
  // BAIUnmountAfterClose injects `afterClose`; the modal has to pass it on.
  it('reports the close through afterClose once open turns false', async () => {
    const environment = createMockEnvironment();
    const afterClose = vi.fn();
    const ui = (open: boolean) => (
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <SchedulerSettingModal
            open={open}
            onRequestClose={() => {}}
            afterClose={afterClose}
          />
        </Suspense>
      </RelayEnvironmentProvider>
    );
    const { rerender } = render(ui(true));
    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation),
      );
    });
    await screen.findByRole('dialog');
    expect(afterClose).not.toHaveBeenCalled();

    rerender(ui(false));

    await waitFor(() => expect(afterClose).toHaveBeenCalledTimes(1));
  });
});
