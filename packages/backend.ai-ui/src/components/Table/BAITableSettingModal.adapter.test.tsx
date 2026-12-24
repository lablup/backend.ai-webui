import BAITableSettingModal, {
  useBAITableSettingModal,
} from './BAITableSettingModal';
import '@testing-library/jest-dom';
import { act, render, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The adapter's own wiring, against stand-ins for ui-common's lazy dialog and
// its hook. BAITableSettingModal.test.tsx runs the real ones.
const ui = vi.hoisted(() => ({
  modalProps: undefined as Record<string, any> | undefined,
  trigger: {
    isOpen: true,
    open: () => {},
    close: () => {},
    triggerProps: {
      isLoading: true,
      onClick: () => {},
      onPointerEnter: () => {},
      onFocus: () => {},
    },
    modalProps: { isOpen: true, onOpenChange: () => {} },
  },
}));

vi.mock('@lablup/ui-common/components/DataGrid', () => ({
  LazyDataGridSettingsModal: (props: Record<string, any>) => {
    ui.modalProps = props;
    return null;
  },
  useDataGridSettingsModal: () => ui.trigger,
}));

const renderModal = (
  props: Partial<React.ComponentProps<typeof BAITableSettingModal>> = {},
) => {
  const onRequestClose = vi.fn();
  render(
    <BAITableSettingModal
      open
      columns={[
        { key: 'name', label: 'Name', required: true },
        { key: 'size', label: 'Size' },
      ]}
      visibleColumnKeys={['size', 'name']}
      onRequestClose={onRequestClose}
      {...props}
    />,
  );
  return { onRequestClose, modal: ui.modalProps! };
};

beforeEach(() => {
  ui.modalProps = undefined;
});

describe('BAITableSettingModal adapter', () => {
  it('maps its props onto LazyDataGridSettingsModal', () => {
    const { modal } = renderModal({ disableReorder: true });
    expect(modal.isOpen).toBe(true);
    expect(modal.columns).toEqual([
      { key: 'name', label: 'Name', isAlwaysVisible: true },
      { key: 'size', label: 'Size', isAlwaysVisible: undefined },
    ]);
    expect(modal.visibleColumnKeys).toEqual(['size', 'name']);
    expect(modal.isReorderable).toBe(false);
    expect(renderModal({ open: false }).modal.isOpen).toBe(false);
    expect(renderModal().modal.isReorderable).toBe(true);
  });

  it('passes the props it does not map through unchanged', () => {
    const { modal } = renderModal({ title: 'Image columns' });
    expect(modal.title).toBe('Image columns');
  });

  it('reports Apply with the result', () => {
    const { modal, onRequestClose } = renderModal();
    const result = { selectedColumnKeys: ['name'], columnOrder: ['name'] };
    act(() => modal.onApply(result));
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(result);
  });

  // ui-common closes a dialog whose chunk failed to load the same way.
  it('reports a close (cancel, or a failed load) as undefined, and ignores an open', () => {
    const { modal, onRequestClose } = renderModal();
    act(() => modal.onOpenChange(true));
    expect(onRequestClose).not.toHaveBeenCalled();
    act(() => modal.onOpenChange(false));
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(undefined);
  });
});

describe('useBAITableSettingModal adapter', () => {
  it('returns ui-common’s open state, close and trigger props', () => {
    const { result } = renderHook(() => useBAITableSettingModal());
    expect(result.current).toEqual({
      open: true,
      close: ui.trigger.close,
      triggerProps: ui.trigger.triggerProps,
    });
  });
});
