import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Each test imports BAITableSettingModal and the dialog mock afresh, so the dialog module starts
// unloaded; `load.release()` resolves (or, with `fail`, rejects) the import.
const load = vi.hoisted(() => ({
  attempts: 0,
  fail: false,
  gate: Promise.resolve(),
  release: () => {},
}));

const mockDialogModule = async () => {
  load.attempts += 1;
  await load.gate;
  if (load.fail) throw new Error('chunk failed to load');
  return {
    default: ({
      isOpen,
      onOpenChange,
    }: {
      isOpen?: boolean;
      onOpenChange?: (isOpen: boolean) => void;
    }) =>
      isOpen ? (
        <div role="dialog">
          <button onClick={() => onOpenChange?.(false)}>close dialog</button>
        </div>
      ) : null,
  };
};

const holdImport = () => {
  load.gate = new Promise((resolve) => {
    load.release = resolve;
  });
};

const renderHarness = async () => {
  const { default: BAITableSettingModal, useBAITableSettingModal } =
    await import('./BAITableSettingModal');
  const { IconButton } = await import('@lablup/ui-common/IconButton');
  const Harness = () => {
    const { open, close, triggerProps } = useBAITableSettingModal();
    return (
      <>
        <IconButton label="Table settings" icon={<span />} {...triggerProps} />
        <BAITableSettingModal
          open={open}
          columns={[{ key: 'name', label: 'Name' }]}
          visibleColumnKeys={['name']}
          onRequestClose={close}
        />
      </>
    );
  };
  const result = render(<Harness />);
  const module = await import('./BAITableSettingModal');
  return { ...result, preload: module.preloadBAITableSettingModal };
};

const trigger = () => screen.getByRole('button', { name: 'Table settings' });
const click = () => act(() => fireEvent.click(trigger()));
const isBusy = () => trigger().getAttribute('aria-busy') === 'true';
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
const finishImport = async () => {
  await act(async () => {
    load.release();
    await vi.advanceTimersByTimeAsync(0);
  });
  // Lets React reveal the Suspense content (it throttles reveals ~300 ms).
  await advance(500);
};

beforeEach(() => {
  vi.resetModules();
  // Re-registered so the import runs again for the fresh module graph.
  vi.doMock('./lazyDataGridSettingsModal', mockDialogModule);
  vi.useFakeTimers();
  load.attempts = 0;
  load.fail = false;
  load.gate = Promise.resolve();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useBAITableSettingModal', () => {
  it('shows the loading state after the grace period of a slow load, then the dialog', async () => {
    holdImport();
    await renderHarness();
    click();
    await advance(149);
    expect(isBusy()).toBe(false);
    await advance(1);
    expect(isBusy()).toBe(true);

    await finishImport();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(isBusy()).toBe(false);
  });

  it('never shows the loading state once the dialog is loaded', async () => {
    const { preload } = await renderHarness();
    await act(() => preload());
    click();
    await advance(500);
    expect(isBusy()).toBe(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('never shows the loading state when the load ends within the grace period', async () => {
    holdImport();
    await renderHarness();
    click();
    await advance(100);
    await act(async () => {
      load.release();
      await vi.advanceTimersByTimeAsync(0);
    });
    for (let elapsed = 0; elapsed < 500; elapsed += 25) {
      await advance(25);
      expect(isBusy()).toBe(false);
    }
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('never shows the loading state for a hover or focus preload alone', async () => {
    holdImport();
    await renderHarness();
    act(() => {
      fireEvent.pointerEnter(trigger());
      fireEvent.focus(trigger());
    });
    await advance(500);
    expect(isBusy()).toBe(false);
    expect(load.attempts).toBe(1);
    await finishImport();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(isBusy()).toBe(false);
  });

  it.each([
    ['inside', 50],
    ['after', 250],
  ])(
    'keeps exactly one dialog open after a double click with the second click %s the grace period',
    async (_when, gap) => {
      holdImport();
      await renderHarness();
      click();
      await advance(gap);
      click();
      await finishImport();
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(load.attempts).toBe(1);
      expect(isBusy()).toBe(false);
    },
  );

  it('clears the loading state when the load fails, and the next click retries', async () => {
    holdImport();
    load.fail = true;
    await renderHarness();
    click();
    await advance(200);
    expect(isBusy()).toBe(true);
    await finishImport();
    expect(isBusy()).toBe(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(load.attempts).toBe(1);

    load.fail = false;
    load.gate = Promise.resolve();
    click();
    await advance(500);
    expect(load.attempts).toBe(2);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(isBusy()).toBe(false);
  });

  it('closes through the dialog and opens again', async () => {
    const { preload } = await renderHarness();
    await act(() => preload());
    click();
    await advance(0);
    act(() =>
      fireEvent.click(screen.getByRole('button', { name: 'close dialog' })),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    click();
    await advance(0);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('leaves no timer or error behind when unmounted while loading', async () => {
    holdImport();
    const { unmount } = await renderHarness();
    click();
    await advance(50);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    await act(async () => {
      load.release();
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(console.error).not.toHaveBeenCalled();
  });
});
