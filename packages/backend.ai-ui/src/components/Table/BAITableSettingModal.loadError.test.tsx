import BAITableSettingModal from './BAITableSettingModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

const load = vi.hoisted(() => ({ attempts: 0 }));

// Every import of the dialog module fails, as a failed chunk fetch would.
vi.mock('./lazyDataGridSettingsModal', () => {
  load.attempts += 1;
  throw new Error('chunk failed to load');
});

const onRequestClose = vi.fn();

const Page = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p>page content</p>
      <button onClick={() => setOpen(true)}>open settings</button>
      <BAITableSettingModal
        open={open}
        columns={[{ key: 'name', label: 'Name' }]}
        visibleColumnKeys={['name']}
        onRequestClose={(result) => {
          onRequestClose(result);
          setOpen(false);
        }}
      />
    </>
  );
};

describe('BAITableSettingModal when the dialog fails to load', () => {
  it('keeps the page, closes once, and tries again on the next open', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<Page />);

    screen.getByRole('button', { name: 'open settings' }).click();
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    expect(onRequestClose).toHaveBeenCalledWith(undefined);
    expect(screen.getByText('page content')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    const firstAttempts = load.attempts;
    expect(firstAttempts).toBeGreaterThan(0);

    screen.getByRole('button', { name: 'open settings' }).click();
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(2));
    expect(load.attempts).toBeGreaterThan(firstAttempts);
    expect(screen.getByText('page content')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
