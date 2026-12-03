/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 ui-common `LazyDataGridSettingsModal` under its BUI name (FR-4096, #11620):
 `open` → `isOpen`, `required` → `isAlwaysVisible`, `disableReorder` →
 `isReorderable`, and one `onRequestClose(result?)` for Apply, cancel and a
 failed load. The strings come from ui-common's catalog.
*/
import {
  LazyDataGridSettingsModal,
  useDataGridSettingsModal,
  type DataGridModalTriggerProps,
  type DataGridSettingsModalProps,
  type DataGridSettingsResult,
} from '@lablup/ui-common/components/DataGrid';
import React from 'react';

export interface UseBAITableSettingModalResult {
  /** Pass to `BAITableSettingModal`'s `open`. */
  open: boolean;
  /** Call from `onRequestClose` once the result is handled. */
  close: () => void;
  /** Spread onto the trigger button (`Button` / `IconButton`). */
  triggerProps: DataGridModalTriggerProps;
}

/**
 * Open state and trigger wiring for a `BAITableSettingModal`: ui-common's
 * `useDataGridSettingsModal` under the BUI return shape.
 */
export const useBAITableSettingModal = (): UseBAITableSettingModalResult => {
  'use memo';
  const { isOpen, close, triggerProps } = useDataGridSettingsModal();
  return { open: isOpen, close, triggerProps };
};

export interface BAITableSettingColumn {
  key: string;
  label: string;
  /** Required columns are always visible and their checkbox is locked. */
  required?: boolean;
}

export type BAITableSettingResult = DataGridSettingsResult;

export interface BAITableSettingModalProps extends Omit<
  DataGridSettingsModalProps,
  | 'isOpen'
  | 'onOpenChange'
  | 'columns'
  | 'visibleColumnKeys'
  | 'isReorderable'
  | 'onApply'
> {
  open: boolean;
  columns: Array<BAITableSettingColumn>;
  /** Currently visible keys, in current display order. */
  visibleColumnKeys: Array<string>;
  disableReorder?: boolean;
  /** `undefined` on cancel or a failed load, the new settings on Apply. */
  onRequestClose: (result?: BAITableSettingResult) => void;
}

const BAITableSettingModal: React.FC<BAITableSettingModalProps> = ({
  open,
  columns,
  visibleColumnKeys,
  disableReorder,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  return (
    <LazyDataGridSettingsModal
      {...modalProps}
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onRequestClose(undefined);
      }}
      columns={columns.map((column) => ({
        key: column.key,
        label: column.label,
        isAlwaysVisible: column.required,
      }))}
      visibleColumnKeys={visibleColumnKeys}
      isReorderable={!disableReorder}
      onApply={(result) => onRequestClose(result)}
    />
  );
};

export default BAITableSettingModal;
