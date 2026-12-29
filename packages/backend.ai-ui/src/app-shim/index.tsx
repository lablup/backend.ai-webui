/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 to-astryx ticket 04 — drop-in for antd's `App.useApp()` /
 `import { message } from 'antd'`, backed by Astryx.

 Call-site contract preserved (the ticket-11 mass migration is a pure import
 swap for ~95% of the 134 `App.useApp()` call sites — answers/07 §5):

     -import { App } from 'antd';
     +import { App } from '../app-shim';

     const { message, modal } = App.useApp();
     message.success('...');                          // toast, close handle, thenable
     modal.confirm({ title, content, onOk });         // AlertDialog/Dialog, thenable

 `notification` is deliberately NOT part of this contract: it is already
 fully isolated behind the jotai store in `useBAINotification.tsx` and
 migrates independently (answers/07 §2).

 Mount the root `<BAIApp>` at the app root (DefaultProviders). It owns
 Astryx's `LayerProvider` (toast viewport + layer stacking), the toast bridge
 registration, and the root imperative-modal host. A nested `<BAIApp>` adds a
 modal host for its region, so `App.useApp().modal` dialogs opened inside it
 take that region's context (theme), as antd's nested `<App>` does.
*/
import {
  registerBridge,
  setMessageConfig,
  type AppShimMessageConfig,
} from './bridge';
import { message, type MessageApi } from './message';
import {
  AppShimModalHost,
  createModalStore,
  modal,
  rootModalStore,
  type ModalApi,
  type ModalStore,
} from './modal';
import { LayerProvider, type LayerToastConfig } from '@lablup/ui-common/Layer';
import {
  MODAL_LIVE_ATTRIBUTE,
  refreshModalBackground,
} from '@lablup/ui-common/Modal';
import { useToast } from '@lablup/ui-common/Toast';
import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export { default as BAIAlertDialog } from './BAIAlertDialog';
export type { BAIAlertDialogProps } from './BAIAlertDialog';
export { message, modal };
export type { MessageApi, ModalApi, AppShimMessageConfig };
export type {
  JointContent,
  MessageArgsProps,
  MessageKind,
  MessageType,
} from './message';
export type { ModalKind, ModalShimFuncProps, ModalShimReturn } from './modal';

/* ------------------------------------------------------------------ useApp */

export interface AppShimApi {
  message: MessageApi;
  modal: ModalApi;
}

interface BAIAppScope {
  store: ModalStore;
  api: AppShimApi;
}

function createScope(store: ModalStore): BAIAppScope {
  return { store, api: { message, modal: store.api } };
}

const ROOT_SCOPE = createScope(rootModalStore);

const BAIAppContext = createContext<BAIAppScope | null>(null);

/** Drop-in for antd's `App.useApp()`. */
export function useApp(): AppShimApi {
  'use memo';
  return (useContext(BAIAppContext) ?? ROOT_SCOPE).api;
}

// Dev-only handle so imperative flows can be driven and asserted from the
// browser console / Playwright without a backend (e.g. the login screen's
// `modal.confirm` branch requires a 409 from a live server to trigger).
// Tree-shaken out of production builds.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as { __baiAppShim?: AppShimApi }).__baiAppShim = ROOT_SCOPE.api;
}

/* ---------------------------------------------------------------- provider */

const BAIAppBridgeMount: React.FC<{
  messageConfig?: AppShimMessageConfig;
}> = ({ messageConfig }) => {
  'use memo';
  const showToast = useToast();

  useEffect(() => {
    setMessageConfig(messageConfig);
  }, [messageConfig]);

  useEffect(() => {
    registerBridge({ showToast });
    return () => registerBridge(null);
  }, [showToast]);

  return null;
};

/**
 * Keeps the toast viewport usable over an open ui-common `Modal`, which inerts
 * everything outside `[data-uic-modal-live]`. `LayerProvider` renders the
 * viewport's outlet right after its children and takes no props for it, so
 * this `<template>` (never inerted, never painted) is rendered last to reach
 * it. Astryx 0.7 moves the viewport into that outlet after this effect runs,
 * so the outlet is marked once the viewport (`[popover]`) appears in it.
 */
const ToastViewportLiveMark: React.FC = () => {
  'use memo';
  const anchorRef = useRef<HTMLTemplateElement>(null);

  useLayoutEffect(() => {
    // Only the outermost LayerProvider owns a viewport; a nested one renders
    // its children bare, and then no viewport ever appears here.
    const outlet = anchorRef.current?.nextElementSibling;
    if (!outlet) return;
    let marked = false;
    const markOnceViewportArrives = () => {
      if (marked || !outlet.querySelector('[popover]')) return;
      marked = true;
      outlet.setAttribute(MODAL_LIVE_ATTRIBUTE, '');
      refreshModalBackground();
    };
    const observer = new MutationObserver(markOnceViewportArrives);
    observer.observe(outlet, { childList: true, subtree: true });
    markOnceViewportArrives();
    return () => {
      observer.disconnect();
      if (!marked) return;
      outlet.removeAttribute(MODAL_LIVE_ATTRIBUTE);
      refreshModalBackground();
    };
  }, []);

  return <template ref={anchorRef} data-bai-toast-viewport-anchor="" />;
};

export interface BAIAppProps {
  children?: ReactNode;
  /** antd `AppProps['message']`-shaped global message config; root `BAIApp` only. */
  message?: AppShimMessageConfig;
  /** Astryx toast viewport config (position, maxVisible, inset); root `BAIApp` only. */
  toast?: LayerToastConfig;
}

const BAIAppComponent: React.FC<BAIAppProps> = ({
  children,
  message: messageConfig,
  toast,
}) => {
  'use memo';
  const parentScope = useContext(BAIAppContext);
  const [nestedScope] = useState(() =>
    parentScope ? createScope(createModalStore()) : null,
  );

  if (nestedScope) {
    return (
      <BAIAppContext.Provider value={nestedScope}>
        <AppShimModalHost store={nestedScope.store} />
        {children}
      </BAIAppContext.Provider>
    );
  }

  return (
    <BAIAppContext.Provider value={ROOT_SCOPE}>
      <LayerProvider toast={toast}>
        <BAIAppBridgeMount messageConfig={messageConfig} />
        <AppShimModalHost store={ROOT_SCOPE.store} />
        {children}
        <ToastViewportLiveMark />
      </LayerProvider>
    </BAIAppContext.Provider>
  );
};

export const BAIApp = Object.assign(BAIAppComponent, { useApp });

/** `import { App } from '../app-shim'` — same call shape as antd's. */
export const App = BAIApp;
