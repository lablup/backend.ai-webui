/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import AdminUserLoginSessionList from './AdminUserLoginSessionList';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => <span>{i18nKey}</span>,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

describe('AdminUserLoginSessionList', () => {
  it.each([
    ['ACTIVE', 'loginSession.StatusActive', 'success'],
    ['REVOKED', 'loginSession.StatusRevoked', 'error'],
    ['INVALIDATED', 'loginSession.StatusInvalidated', 'neutral'],
  ])('draws %s as a %s Badge (%s)', async (status, label, variant) => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        LoginSession: () => ({ status }),
        DateTime: () => '2026-01-01T00:00:00Z',
      }),
    );

    render(
      <NuqsTestingAdapter>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <AdminUserLoginSessionList />
          </Suspense>
        </RelayEnvironmentProvider>
      </NuqsTestingAdapter>,
    );

    const chip = (await screen.findByText(label)).closest('.astryx-badge');
    expect(chip).toHaveAttribute('data-variant', variant);
  });
});
