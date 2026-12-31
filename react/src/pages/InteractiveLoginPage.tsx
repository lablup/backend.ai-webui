/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CSSTokenVariables } from '../components/MainLayout/MainLayout';
import { useSuspendedBackendaiClient } from '../hooks';
import { useCurrentUserInfo } from '../hooks/backendai';
import { Button } from '@astryxdesign/core/Button';
import { MetadataListItem } from '@astryxdesign/core/MetadataList';
import {
  BAI_Z_INDEX,
  BAIAlert,
  BAICard,
  BAIFlex,
  BAIMetadataList,
  BAIText,
  getDocumentSite,
  resolveCallbackUrl,
} from 'backend.ai-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const InteractiveLoginPage = () => {
  return (
    <>
      <CSSTokenVariables />
      <Suspense>
        <Children />
      </Suspense>
    </>
  );
};

const Children = () => {
  'use memo';
  useSuspendedBackendaiClient();
  const [userInfo] = useCurrentUserInfo();
  const { pathname, search } = useLocation();
  const [callback] = useQueryState('callback', parseAsString);
  const [name] = useQueryState('name', parseAsString);
  const { t } = useTranslation();

  // This page is served by the webserver, so its site is the webserver's.
  const [webserverSite] = useState(getDocumentSite);

  // Never navigate to the raw param: only an http(s) URL same-site with the
  // webserver passes, and an unknown site passes nothing. Blank → null, since
  // the helper would fall back to this page.
  const hasCallback = !!callback?.trim();
  const resolvedCallback =
    hasCallback && webserverSite
      ? resolveCallbackUrl(callback, undefined, webserverSite)
      : null;

  // This route has no MainLayout, so the interactive-login card is its "main
  // UI". Put the splash into login-backdrop mode (keeps the Diagonal Weave +
  // version/copyright as the background, hides the loader) — the same backdrop
  // the login screen uses — and render the card above it. Without this the
  // splash is never dismissed and covers the card, leaving the screen stuck on
  // the loading curtain.
  useEffect(() => {
    (
      globalThis as typeof globalThis & { __enterLoginBackdrop?: () => void }
    ).__enterLoginBackdrop?.();
  }, []);

  return (
    <BAIFlex
      direction="column"
      align="center"
      justify="center"
      style={{ position: 'fixed', inset: 0, zIndex: BAI_Z_INDEX.loginHost }}
    >
      <BAICard title={t('interactiveLogin.InteractiveLoginWithBackendAI')}>
        <BAIFlex direction="column" gap={'sm'} align="stretch">
          {t('interactiveLogin.ConfirmLoginMessage', {
            username: userInfo.username,
            email: userInfo.email,
          })}
          <BAIMetadataList columns="single">
            <MetadataListItem label={t('interactiveLogin.ServiceName')}>
              {name}
            </MetadataListItem>
            <MetadataListItem label={t('interactiveLogin.RedirectDestination')}>
              {resolvedCallback ? (
                <BAIText code>{new URL(resolvedCallback).origin}</BAIText>
              ) : (
                '-'
              )}
            </MetadataListItem>
          </BAIMetadataList>
          {hasCallback && !resolvedCallback && (
            <BAIAlert
              type="warning"
              showIcon
              title={t('interactiveLogin.CallbackNotAllowed')}
            />
          )}
          <BAIFlex
            direction="row"
            justify="between"
            style={{ alignSelf: 'stretch' }}
          >
            {
              // @ts-ignore
              globalThis?.backendaiclient?._config
                ?.enableInteractiveLoginAccountSwitch ? (
                <Button
                  size="lg"
                  label={t('interactiveLogin.UseAnotherAccount')}
                  onClick={() => {
                    const event: CustomEvent = new CustomEvent(
                      'backend-ai-logout',
                      {
                        detail: {
                          callbackURL: `${pathname}${search}`,
                        },
                      },
                    );
                    document.dispatchEvent(event);
                  }}
                />
              ) : (
                <div></div>
              )
            }
            <Button
              size="lg"
              variant="primary"
              label={t('login.Login')}
              isDisabled={!resolvedCallback}
              onClick={() => {
                if (resolvedCallback) {
                  window.location.href = resolvedCallback;
                }
              }}
            />
          </BAIFlex>
        </BAIFlex>
      </BAICard>
    </BAIFlex>
  );
};

export default InteractiveLoginPage;
