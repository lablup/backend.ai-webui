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
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

// The dialog carries dnd-kit, so it loads on first open, not with the page.
const [
  DataGridSettingsModal,
  preloadDataGridSettingsModal,
  resetDataGridSettingsModal,
] = lazyWithPreload(() => import('./lazyDataGridSettingsModal'));

/** Starts loading the dialog; call it on the trigger's pointer-enter and focus. */
export const preloadBAITableSettingModal = (): Promise<void> =>
  preloadDataGridSettingsModal().then(
    () => {},
    () => {},
  );

// ui-common's DataGrid settings trigger waits as long before its spinner.
const LOADING_GRACE_MS = 150;

export interface UseBAITableSettingModalResult {
  /** Pass to `BAITableSettingModal`'s `open`. */
  open: boolean;
  /** Call from `onRequestClose` once the result is handled. */
  close: () => void;
  /** Spread onto the trigger button (`Button` / `IconButton`). */
  triggerProps: {
    isLoading: boolean;
    onClick: () => void;
    onPointerEnter: () => void;
    onFocus: () => void;
  };
}

/**
 * Open state and trigger wiring for a `BAITableSettingModal`. A click opens
 * the dialog (never toggles it), and while its code is still loading after
 * the grace period the trigger shows its loading state and ignores clicks.
 */
export const useBAITableSettingModal = (): UseBAITableSettingModalResult => {
  'use memo';
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isRequesting = useRef(false);
  const graceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      clearTimeout(graceTimer.current);
    };
  }, []);

  const requestOpen = () => {
    setOpen(true);
    if (isRequesting.current) return;
    isRequesting.current = true;
    graceTimer.current = setTimeout(() => setIsLoading(true), LOADING_GRACE_MS);
    const settle = () => {
      isRequesting.current = false;
      clearTimeout(graceTimer.current);
      if (isMounted.current) setIsLoading(false);
    };
    // Settles in a microtask when the module is already loaded, so no spinner.
    // A failure is the modal's to handle: it closes and the next click retries.
    preloadDataGridSettingsModal().then(settle, settle);
  };

  return {
    open,
    close: () => setOpen(false),
    triggerProps: {
      isLoading,
      onClick: requestOpen,
      onPointerEnter: preloadBAITableSettingModal,
      onFocus: preloadBAITableSettingModal,
    },
  };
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
        // The next open, not this render, tries the import again.
        resetDataGridSettingsModal();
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
