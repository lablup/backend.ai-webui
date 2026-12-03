/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 ui-common `DataGridSettingsModal` under its BUI name (FR-4096): `open` →
 `isOpen`, `required` → `isAlwaysVisible`, `disableReorder` → `isReorderable`,
 and one `onRequestClose(result?)` for both Apply and cancel. The strings come
 from ui-common's catalog.
*/
import { lazyWithPreload } from '../../helper/lazyWithPreload';
import type {
  DataGridSettingsModalProps,
  DataGridSettingsResult,
} from '@lablup/ui-common/components/DataGrid';
import React, { Suspense, useState } from 'react';

// The dialog carries dnd-kit, so it loads on first open, not with the page.
const [DataGridSettingsModal, preloadDataGridSettingsModal] = lazyWithPreload(
  () => import('./lazyDataGridSettingsModal'),
);

/** Starts loading the dialog; call it on the trigger's pointer-enter and focus. */
export const preloadBAITableSettingModal = (): Promise<void> =>
  preloadDataGridSettingsModal().then(
    () => {},
    () => {},
  );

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
  /** `undefined` on cancel, the new settings on Apply. */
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
  const [hasOpened, setHasOpened] = useState(open);
  if (open && !hasOpened) setHasOpened(true);
  if (!hasOpened) return null;
  return (
    <Suspense fallback={null}>
      <DataGridSettingsModal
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
    </Suspense>
  );
};

export default BAITableSettingModal;
