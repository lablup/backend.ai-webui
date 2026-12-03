import BAITableSettingModal, {
  preloadBAITableSettingModal,
} from './BAITableSettingModal';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'size', label: 'Size' },
];

describe('BAITableSettingModal', () => {
  it('renders nothing until first opened', () => {
    const { container } = render(
      <BAITableSettingModal
        open={false}
        columns={columns}
        visibleColumnKeys={['name', 'size']}
        onRequestClose={() => {}}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the preloaded dialog and reports Apply', async () => {
    await preloadBAITableSettingModal();
    const onRequestClose = vi.fn();
    const { rerender } = render(
      <BAITableSettingModal
        open={false}
        columns={columns}
        visibleColumnKeys={['name', 'size']}
        onRequestClose={onRequestClose}
      />,
    );
    rerender(
      <BAITableSettingModal
        open
        columns={columns}
        visibleColumnKeys={['name', 'size']}
        onRequestClose={onRequestClose}
      />,
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Size' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onRequestClose).toHaveBeenCalledWith(
      expect.objectContaining({ selectedColumnKeys: ['name'] }),
    );
  });
});
