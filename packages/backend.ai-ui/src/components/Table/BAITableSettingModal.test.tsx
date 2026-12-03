import BAITableSettingModal, {
  useBAITableSettingModal,
} from './BAITableSettingModal';
import { IconButton } from '@lablup/ui-common/IconButton';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

// Runs ui-common's real lazy dialog and hook. The dialog module stays loaded
// for the rest of the file once the first test loaded it.
const columns = [
  { key: 'name', label: 'Name', required: true },
  { key: 'size', label: 'Size' },
];

const Harness = ({
  onRequestClose,
}: {
  onRequestClose: (result?: unknown) => void;
}) => {
  const { open, close, triggerProps } = useBAITableSettingModal();
  return (
    <>
      <IconButton label="Table settings" icon={<span />} {...triggerProps} />
      <BAITableSettingModal
        open={open}
        columns={columns}
        visibleColumnKeys={['name', 'size']}
        onRequestClose={(result) => {
          onRequestClose(result);
          close();
        }}
      />
    </>
  );
};

const trigger = () => screen.getByRole('button', { name: 'Table settings' });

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
  });

  it('preloads on hover without the loading state, and one double click opens one dialog', async () => {
    const onRequestClose = vi.fn();
    render(<Harness onRequestClose={onRequestClose} />);
    act(() => {
      fireEvent.pointerEnter(trigger());
      fireEvent.focus(trigger());
    });
    expect(trigger()).not.toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('dialog')).toBeNull();

    act(() => {
      fireEvent.click(trigger());
      fireEvent.click(trigger());
    });
    expect(await screen.findAllByRole('dialog')).toHaveLength(1);
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('locks a required column, reports Apply once, and reports cancel as undefined', async () => {
    const onRequestClose = vi.fn();
    render(<Harness onRequestClose={onRequestClose} />);

    await userEvent.click(trigger());
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Name' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Size' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ selectedColumnKeys: ['name'] }),
    );

    onRequestClose.mockClear();
    await userEvent.click(trigger());
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(undefined);
  });
});
