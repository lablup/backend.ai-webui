/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import BAIDeleteConfirmModal from './BAIDeleteConfirmModal';
import BAIModal from './BAIModal';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const captureUnhandledRejections = () => {
  const reasons: unknown[] = [];
  const previous = process.rawListeners('unhandledRejection');
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', (reason) => {
    reasons.push(reason);
  });
  onTestFinished(() => {
    process.removeAllListeners('unhandledRejection');
    for (const restored of previous) {
      process.on(
        'unhandledRejection',
        restored as (...args: unknown[]) => void,
      );
    }
  });
  return reasons;
};

const deferred = () => {
  let resolve: () => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe.each([
  {
    name: 'BAIModal',
    okName: 'Save',
    renderModal: (onOk: () => Promise<void>, onCancel: () => void) =>
      render(
        <BAIModal
          open
          title="Settings"
          okText="Save"
          onOk={onOk}
          onCancel={onCancel}
        >
          <span>Inside</span>
        </BAIModal>,
      ),
  },
  {
    name: 'BAIDeleteConfirmModal',
    okName: 'Delete',
    renderModal: (onOk: () => Promise<void>, onCancel: () => void) =>
      render(
        <BAIDeleteConfirmModal
          open
          items={[{ key: 'a', label: 'my-folder' }]}
          onOk={onOk}
          onCancel={onCancel}
        />,
      ),
  },
])('$name with an onOk that returns a promise', ({ okName, renderModal }) => {
  it('keeps the OK button pending until the promise resolves', async () => {
    const { promise, resolve } = deferred();
    const onOk = vi.fn(() => promise);
    renderModal(onOk, vi.fn());
    const ok = screen.getByRole('button', { name: okName });

    await userEvent.click(ok);
    await userEvent.click(ok);
    expect(onOk).toHaveBeenCalledTimes(1);
    expect(ok).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      resolve();
    });
    expect(ok).not.toHaveAttribute('aria-busy', 'true');
  });

  it('clears the pending state and stays open when the promise rejects', async () => {
    const { promise, reject } = deferred();
    const onCancel = vi.fn();
    renderModal(() => promise, onCancel);
    const ok = screen.getByRole('button', { name: okName });
    const rejection = new Error('failed');
    const unhandled = captureUnhandledRejections();

    await userEvent.click(ok);
    expect(ok).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      reject(rejection);
    });
    expect(ok).not.toHaveAttribute('aria-busy', 'true');
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: okName })).toBeInTheDocument();
    await waitFor(() => expect(unhandled).toEqual([rejection]));
  });
});

describe('BAIModal close requests while OK is busy', () => {
  const closeEveryWay = async () => {
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(cancel).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(cancel);
    await userEvent.keyboard('{Escape}');
    const close = screen.getByRole('button', { name: /close/i });
    expect(close).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(close);
  };

  it('ignores them while the onOk promise is pending', async () => {
    const { promise, resolve } = deferred();
    const onCancel = vi.fn();
    render(
      <BAIModal
        open
        title="Settings"
        okText="Save"
        cancelText="Cancel"
        onOk={() => promise}
        onCancel={onCancel}
      >
        <span>Inside</span>
      </BAIModal>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await closeEveryWay();
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      resolve();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('ignores them while confirmLoading is set', async () => {
    const onCancel = vi.fn();
    render(
      <BAIModal
        open
        title="Settings"
        cancelText="Cancel"
        confirmLoading
        onCancel={onCancel}
      >
        <span>Inside</span>
      </BAIModal>,
    );
    await closeEveryWay();
    expect(onCancel).not.toHaveBeenCalled();
  });
});

describe('BAIModal footer render function', () => {
  const Harness = () => {
    const [count, setCount] = useState(0);
    return (
      <>
        <button onClick={() => setCount((value) => value + 1)}>
          bump {count}
        </button>
        <BAIModal
          open
          title="Settings"
          okText="Save"
          okButtonProps={{ disabled: false }}
          onOk={() => new Promise<void>(() => undefined)}
          footer={(_originNode, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <span>Inside {count}</span>
        </BAIModal>
      </>
    );
  };

  it('draws no footer when the function returns null', () => {
    render(
      <BAIModal open title="Settings" footer={() => null}>
        <span>Inside</span>
      </BAIModal>,
    );
    expect(document.querySelector('.bai-modal__footer')).toBeNull();
  });

  it('keeps the OK button mounted and pending when the caller re-renders', async () => {
    render(<Harness />);
    const ok = screen.getByRole('button', { name: 'Save' });
    await userEvent.click(ok);
    expect(ok).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      screen.getByText(/^bump/).click();
    });
    expect(screen.getByRole('button', { name: 'Save' })).toBe(ok);
    expect(ok).toHaveAttribute('aria-busy', 'true');
  });
});
