/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 ui-common `DataGridSettingsModal` under its BUI name (FR-4096): `open` →
 `isOpen`, `required` → `isAlwaysVisible`, `disableReorder` → `isReorderable`,
 and one `onRequestClose(result?)` for both Apply and cancel. The strings come
 from ui-common's catalog.
*/
import { LazyLoadError, lazyWithPreload } from '../../helper/lazyWithPreload';
import useBAILogger from '../../hooks/useBAILogger';
import type {
  DataGridSettingsModalProps,
  DataGridSettingsResult,
} from '@lablup/ui-common/components/DataGrid';
import React, { Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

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
  const { logger } = useBAILogger();
  const [hasOpened, setHasOpened] = useState(open);
  // Set when the dialog's chunk fails to load; cleared by the next open.
  const [loadFailed, setLoadFailed] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setLoadFailed(false);
  }
  if (open && !hasOpened) setHasOpened(true);
  if (!hasOpened || loadFailed) return null;
  return (
    // Only a failed chunk load closes quietly; the next open retries it.
    // Any other error goes on to the enclosing boundary.
    <ErrorBoundary
      fallbackRender={({ error }) => {
        if (!(error instanceof LazyLoadError)) throw error;
        return null;
      }}
      // Runs only once the fallback rendered, i.e. for a LazyLoadError.
      onError={(error) => {
        logger.error(
          'BAITableSettingModal: the dialog failed to load',
          (error as LazyLoadError).cause,
        );
        setLoadFailed(true);
        onRequestClose(undefined);
      }}
    >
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
    </ErrorBoundary>
  );
};

export default BAITableSettingModal;
