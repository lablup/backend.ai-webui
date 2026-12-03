import useBAILogger from '../../hooks/useBAILogger';
import BAITableSettingModal from './BAITableSettingModal';
import '@testing-library/jest-dom';
import {
  act,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The dialog module is module-level state in BAITableSettingModal: once it
// loads it stays loaded, so the failing cases run before the loading ones.
const load = vi.hoisted(() => ({
  attempts: 0,
  fail: true,
  throwOnRender: false,
  mounts: 0,
}));

vi.mock('./lazyDataGridSettingsModal', async () => {
  load.attempts += 1;
  if (load.fail) throw new Error('chunk failed to load');
  const { useEffect } = await import('react');
  const FakeDialog = ({
    isOpen,
    onOpenChange,
  }: {
    isOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
  }) => {
    useEffect(() => {
      load.mounts += 1;
    }, []);
    if (load.throwOnRender) throw new Error('dialog render bug');
    return isOpen ? (
      <div role="dialog">
        <button onClick={() => onOpenChange?.(false)}>close dialog</button>
      </div>
    ) : null;
  };
  return { default: FakeDialog };
});

const columns = [{ key: 'name', label: 'Name' }];

/** A parent that follows the close request, as every call site does. */
const Page = ({ onRequestClose }: { onRequestClose: () => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p>page content</p>
      <button onClick={() => setOpen(true)}>open settings</button>
      <BAITableSettingModal
        open={open}
        columns={columns}
        visibleColumnKeys={['name']}
        onRequestClose={() => {
          onRequestClose();
          setOpen(false);
        }}
      />
    </>
  );
};

const openSettings = () =>
  act(() => screen.getByRole('button', { name: 'open settings' }).click());

let errorSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  const { result } = renderHook(() => useBAILogger());
  errorSpy = vi.spyOn(result.current.logger, 'error');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

const loadFailureLogs = () =>
  errorSpy.mock.calls.filter(
    ([message]: unknown[]) =>
      message === 'BAITableSettingModal: the dialog failed to load',
  );

describe('BAITableSettingModal when the dialog chunk fails to load', () => {
  it('closes quietly, logs the import error, and retries on the next open', async () => {
    const onRequestClose = vi.fn();
    render(<Page onRequestClose={onRequestClose} />);

    openSettings();
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    expect(screen.getByText('page content')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(loadFailureLogs()).toHaveLength(1);
    // The import error itself (Vitest wraps a throwing mock factory's error).
    const logged = loadFailureLogs()[0][1] as Error;
    expect(logged).toBeInstanceOf(Error);
    expect(`${logged.message} ${(logged.cause as Error)?.message}`).toContain(
      'chunk failed to load',
    );
    const attempts = load.attempts;

    openSettings();
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(2));
    expect(load.attempts).toBeGreaterThan(attempts);
    expect(screen.getByText('page content')).toBeInTheDocument();
  });

  it('does not retry in a loop while the parent ignores the close request', async () => {
    const onRequestClose = vi.fn();
    const StubbornPage = () => {
      const [open, setOpen] = useState(false);
      const [, tick] = useState(0);
      return (
        <>
          <button onClick={() => setOpen(true)}>open</button>
          <button onClick={() => setOpen(false)}>close</button>
          <button onClick={() => tick((n) => n + 1)}>rerender</button>
          <BAITableSettingModal
            open={open}
            columns={columns}
            visibleColumnKeys={['name']}
            onRequestClose={onRequestClose}
          />
        </>
      );
    };
    const click = (name: string) =>
      act(() => screen.getByRole('button', { name }).click());
    render(<StubbornPage />);

    click('open');
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    const attempts = load.attempts;
    for (let i = 0; i < 5; i++) {
      click('rerender');
      await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    }
    expect(load.attempts).toBe(attempts);
    expect(onRequestClose).toHaveBeenCalledTimes(1);

    click('close');
    click('open');
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(2));
    expect(load.attempts).toBeGreaterThan(attempts);
  });
});

describe('BAITableSettingModal once the dialog chunk loads', () => {
  it('lets a render error of the loaded dialog reach the enclosing boundary', async () => {
    load.fail = false;
    load.throwOnRender = true;
    const onRequestClose = vi.fn();
    render(
      <ErrorBoundary
        fallbackRender={({ error }) => <p>outer: {(error as Error).message}</p>}
      >
        <BAITableSettingModal
          open
          columns={columns}
          visibleColumnKeys={['name']}
          onRequestClose={onRequestClose}
        />
      </ErrorBoundary>,
    );
    expect(
      await screen.findByText('outer: dialog render bug'),
    ).toBeInTheDocument();
    expect(onRequestClose).not.toHaveBeenCalled();
    expect(loadFailureLogs()).toHaveLength(0);
  });

  it('keeps the loaded dialog mounted between opens', async () => {
    load.throwOnRender = false;
    load.mounts = 0;
    const onRequestClose = vi.fn();
    render(<Page onRequestClose={onRequestClose} />);

    openSettings();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'close dialog' }).click());
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();

    openSettings();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(load.mounts).toBe(1);
    expect(loadFailureLogs()).toHaveLength(0);
  });
});
