import { exitActAs } from '../helper/actAs';
import ActAsRefusedNotifier from './ActAsRefusedNotifier';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../helper/actAs', () => ({ exitActAs: vi.fn() }));

const refuse = (reason: string) =>
  act(() => {
    document.dispatchEvent(
      new CustomEvent('backend-ai-act-as-refused', { detail: { reason } }),
    );
  });

describe('ActAsRefusedNotifier', () => {
  it('shows one dialog with the first reason and a way out', async () => {
    render(<ActAsRefusedNotifier />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    refuse('the user to act as may not log in');
    refuse('a later refusal');

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByText('actAs.CannotUseAsThisUser')).toBeInTheDocument();
    expect(
      screen.getByText('the user to act as may not log in'),
    ).toBeInTheDocument();
    expect(screen.queryByText('a later refusal')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'actAs.Exit' }));

    expect(exitActAs).toHaveBeenCalledTimes(1);
  });
});
