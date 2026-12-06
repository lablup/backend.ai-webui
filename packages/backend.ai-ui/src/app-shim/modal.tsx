/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 to-astryx ticket 04 — antd `modal.confirm/error/info/...` drop-in composed on
 ui-common `Modal` (portalled, not promoted to the top layer — FR-3578).

 antd call-site contract preserved:

     modal.confirm({ title, content, okText, cancelText, okType, onOk, onCancel });
     const h = modal.confirm({...}); h.destroy();      // imperative handle
     const ok = await modal.confirm({...});            // thenable: true=ok, false=cancel
     modal.error({ title, content, onOk });            // single-button variants

 Architecture: imperative calls push a task into a module-level store; the
 `<AppShimModalHost>` (mounted once by `<BAIAppProvider>`) subscribes via
 `useSyncExternalStore` and renders one Astryx dialog per task. No bridge
 registration is needed — tasks created before the host mounts simply wait in
 the store. This also gives us the cancel signal that Astryx's own
 `useImperativeAlertDialog` swallows (its internal `onOpenChange` only closes,
 with no callback), plus per-task ok-button loading state.

 Branching (answers/07 §4): `confirm` with plain-text title/content and no
 `maskClosable`/`closable` renders the WAI-ARIA alert-dialog shape, which is
 `BAIAlertDialog`. Everything else gets the `ModalHeader` + `Layout` shape on
 `Modal`. Dismissal follows antd's confirm-family defaults (Escape yes,
 backdrop no) unless `keyboard` / `maskClosable` / `closable` say otherwise.

 Promise/close semantics (all antd-matching):
 - `onOk` returning a promise puts the ok button into loading and closes only
   on resolve; a REJECTED promise keeps the dialog open.
 - Escape / backdrop / cancel button / header close -> `onCancel()` +
   resolve(false).
 - `.destroy()` closes without firing onOk/onCancel.
 - `.update()` throws — 0 real usages repo-wide (answers/07 §1.1), kept loud.
*/
import BAIAlertDialog from '../components/BAIAlertDialog';
import {
  toModalPurpose,
  useBlockModalEscape,
} from '../hooks/internal/useModalDismissal';
import { useBAIi18n } from '../hooks/useBAIi18n';
import { Button } from '@lablup/ui-common/Button';
import { Layout, LayoutContent, LayoutFooter } from '@lablup/ui-common/Layout';
import { Modal, ModalHeader } from '@lablup/ui-common/Modal';
import { HStack } from '@lablup/ui-common/Stack';
import {
  Theme,
  ThemeContext,
  type ThemeContextValue,
} from '@lablup/ui-common/theme';
import React, { isValidElement, useContext, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

export type ModalKind = 'confirm' | 'info' | 'success' | 'error' | 'warning';

export interface ModalShimFuncProps {
  title?: ReactNode;
  content?: ReactNode;
  okText?: ReactNode;
  cancelText?: ReactNode;
  okType?: 'primary' | 'danger' | 'default' | 'dashed' | 'link' | 'text';
  /**
   * `danger`/`disabled` are honoured. `loading` is accepted and ignored:
   * antd itself only reflects a *static* `loading` here (there is no
   * `.update()` path in this repo), and the shim derives ok-button loading
   * from the pending `onOk` promise instead.
   */
  okButtonProps?: { danger?: boolean; disabled?: boolean; loading?: unknown };
  /** `disabled` is honoured on the cancel button; other keys are ignored. */
  cancelButtonProps?: {
    danger?: boolean;
    disabled?: boolean;
    loading?: unknown;
  };
  /** May return a promise — see the promise semantics note above. */
  onOk?: () => unknown;
  onCancel?: () => unknown;
  width?: number | string;
  /** Forwarded to ui-common `Modal`'s `zIndex`, a request inside the modal band. */
  zIndex?: number;
  /**
   * PILOT-DECISION: the following antd props are accepted for call-site
   * compatibility but have no Astryx destination and are ignored:
   * - `centered` — Astryx dialogs are always centered.
   * - `icon` — the dialog has no icon slot; severity reads from the action
   *   button variant instead.
   */
  centered?: boolean;
  icon?: ReactNode;
  /** Whether a backdrop click cancels. Default `false` (antd's confirm). */
  maskClosable?: boolean;
  /** Whether Escape cancels. Default `true`. */
  keyboard?: boolean;
  /**
   * `false` removes the header close button; `true` asks for one, which only
   * the `Modal` branch has. Default: shown on that branch.
   */
  closable?: boolean;
}

/** antd's confirm return: an imperative handle that is also thenable. */
export interface ModalShimReturn extends PromiseLike<boolean> {
  destroy: () => void;
  update: (config: ModalShimFuncProps) => void;
}

/* ------------------------------------------------------------------- store */

interface ModalTask {
  id: number;
  kind: ModalKind;
  options: ModalShimFuncProps;
  isLoading: boolean;
  resolve: (confirmed: boolean) => void;
  /** The nearest Astryx theme where `App.useApp()` was called, if any. */
  themeContext: ThemeContextValue | null;
}

let tasks: readonly ModalTask[] = [];
let nextTaskId = 1;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): readonly ModalTask[] {
  return tasks;
}

function patchTask(id: number, patch: Partial<ModalTask>): void {
  tasks = tasks.map((task) => (task.id === id ? { ...task, ...patch } : task));
  emit();
}

function removeTask(id: number): void {
  tasks = tasks.filter((task) => task.id !== id);
  emit();
}

function settleTask(task: ModalTask, confirmed: boolean): void {
  removeTask(task.id);
  task.resolve(confirmed);
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === 'function'
  );
}

function runOk(task: ModalTask): void {
  // A synchronous throw propagates from the click handler and keeps the
  // dialog open — same observable behaviour as a rejected promise.
  const result = task.options.onOk?.();
  if (isThenable(result)) {
    patchTask(task.id, { isLoading: true });
    result.then(
      () => settleTask(task, true),
      // antd keeps the dialog open when onOk's promise rejects.
      () => patchTask(task.id, { isLoading: false }),
    );
  } else {
    settleTask(task, true);
  }
}

function runCancel(task: ModalTask): void {
  task.options.onCancel?.();
  settleTask(task, false);
}

function openModal(
  kind: ModalKind,
  options: ModalShimFuncProps,
  themeContext: ThemeContextValue | null,
): ModalShimReturn {
  let resolve: (confirmed: boolean) => void = () => {};
  const settled = new Promise<boolean>((r) => {
    resolve = r;
  });
  const id = nextTaskId++;
  tasks = [
    ...tasks,
    { id, kind, options, isLoading: false, resolve, themeContext },
  ];
  emit();
  return {
    destroy: () => {
      const task = tasks.find((t) => t.id === id);
      if (task) {
        // antd's destroy() closes without firing onOk/onCancel; resolve(false)
        // so an awaiting caller is never left dangling.
        settleTask(task, false);
      }
    },
    update: () => {
      throw new Error(
        'app-shim modal .update() is not implemented — 0 real usages ' +
          'repo-wide (answers/07 §1.1). Re-show a new modal instead.',
      );
    },
    then: (onfulfilled, onrejected) => settled.then(onfulfilled, onrejected),
  };
}

function createModalApi(getThemeContext: () => ThemeContextValue | null) {
  const open = (kind: ModalKind) => (options: ModalShimFuncProps) =>
    openModal(kind, options, getThemeContext());
  return {
    confirm: open('confirm'),
    info: open('info'),
    success: open('success'),
    error: open('error'),
    warning: open('warning'),
  };
}

/** Renders in the host's theme (the app root's). */
export const modal = createModalApi(() => null);

export type ModalApi = typeof modal;

const scopedModalApis = new Map<string, ModalApi>();

/**
 * A modal API whose dialogs render in `themeContext` (e.g. the admin accent),
 * since the host sits above every nested Theme. One stable API per theme name
 * and mode: a theme's name already identifies its CSS.
 */
export function getThemedModalApi(
  themeContext: ThemeContextValue | null,
): ModalApi {
  if (!themeContext) {
    return modal;
  }
  const key = `${themeContext.theme.name}|${themeContext.mode}`;
  let api = scopedModalApis.get(key);
  if (!api) {
    api = createModalApi(() => themeContext);
    scopedModalApis.set(key, api);
  }
  return api;
}

function isSameTheme(
  a: ThemeContextValue | null,
  b: ThemeContextValue | null,
): boolean {
  return a?.theme.name === b?.theme.name && a?.mode === b?.mode;
}

/* -------------------------------------------------------------------- host */

function isPlainText(node: ReactNode): boolean {
  return node == null || typeof node === 'string' || typeof node === 'number';
}

/**
 * Best-effort text extraction for string-typed Astryx slots
 * (`DialogHeader.title`, `Button.label`). antd accepts ReactNode everywhere;
 * JSX structure is flattened to its text.
 */
function toText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string') {
    return node;
  }
  if (typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(toText).join('');
  }
  if (isValidElement(node)) {
    return toText((node.props as { children?: ReactNode }).children);
  }
  return '';
}

const AppShimModalTask: React.FC<{ task: ModalTask }> = ({ task }) => {
  'use memo';
  const { t } = useBAIi18n();
  const { kind, options } = task;
  const isDanger =
    options.okType === 'danger' || options.okButtonProps?.danger === true;
  const okLabel = toText(options.okText) || 'OK';
  const cancelLabel = toText(options.cancelText) || undefined;

  // Escape, the mask, the header X and the cancel button all land here.
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      runCancel(task);
    }
  };

  const maskClosable = options.maskClosable === true;
  const keyboard = options.keyboard !== false;
  // AlertModal fixes `purpose="form"` and has no header close button.
  const isAlert =
    kind === 'confirm' &&
    !maskClosable &&
    options.closable !== true &&
    isPlainText(options.title) &&
    isPlainText(options.content);
  const purpose = toModalPurpose(maskClosable, keyboard);
  useBlockModalEscape(!keyboard && (isAlert || purpose === 'info'));

  if (isAlert) {
    return (
      <BAIAlertDialog
        isOpen
        onOpenChange={handleOpenChange}
        width={options.width}
        zIndex={options.zIndex}
        title={toText(options.title)}
        description={toText(options.content)}
        cancelLabel={cancelLabel}
        isCancelDisabled={options.cancelButtonProps?.disabled}
        actionLabel={okLabel}
        actionVariant={isDanger ? 'destructive' : 'primary'}
        isActionLoading={task.isLoading}
        isActionDisabled={options.okButtonProps?.disabled}
        onAction={() => runOk(task)}
      />
    );
  }

  return (
    <Modal
      isOpen
      onOpenChange={handleOpenChange}
      width={options.width}
      zIndex={options.zIndex}
      purpose={purpose}
    >
      <Layout
        header={
          <ModalHeader
            title={toText(options.title)}
            onOpenChange={
              options.closable === false ? undefined : handleOpenChange
            }
          />
        }
        content={
          options.content != null ? (
            <LayoutContent>{options.content}</LayoutContent>
          ) : undefined
        }
        footer={
          <LayoutFooter>
            <HStack justify="end" gap={2} align="center">
              {kind === 'confirm' && (
                <Button
                  label={cancelLabel ?? t('general.button.Cancel')}
                  variant="secondary"
                  isDisabled={options.cancelButtonProps?.disabled}
                  onClick={() => runCancel(task)}
                />
              )}
              <Button
                label={okLabel}
                // antd's confirm default is a plain primary ok, not destructive.
                variant={isDanger ? 'destructive' : 'primary'}
                isLoading={task.isLoading}
                isDisabled={options.okButtonProps?.disabled}
                onClick={() => runOk(task)}
              />
            </HStack>
          </LayoutFooter>
        }
      />
    </Modal>
  );
};

/**
 * Renders every pending imperative modal task. Mounted exactly once by
 * `<BAIAppProvider>`. Concurrent tasks each get their own portal, and
 * ui-common's modal stack keeps them in call order.
 */
export const AppShimModalHost: React.FC = () => {
  'use memo';
  const currentTasks = useSyncExternalStore(subscribe, getSnapshot);
  const hostThemeContext = useContext(ThemeContext);
  return (
    <>
      {currentTasks.map((task) =>
        task.themeContext &&
        !isSameTheme(task.themeContext, hostThemeContext) ? (
          <Theme
            key={task.id}
            theme={task.themeContext.theme}
            mode={task.themeContext.mode}
          >
            <AppShimModalTask task={task} />
          </Theme>
        ) : (
          <AppShimModalTask key={task.id} task={task} />
        ),
      )}
    </>
  );
};
