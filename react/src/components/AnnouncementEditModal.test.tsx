/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import AnnouncementEditModal from './AnnouncementEditModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// The announcement lives in the domain app config now (FR-3877) and the content
// suspends on that Relay read. Stubbing the hooks puts the test past that phase.
vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-1', name: 'default' }),
}));
vi.mock('../hooks/useAppConfig', () => ({
  useScopedAppConfig: () => ({
    scopedAppConfig: {
      domainConfig: {
        settings: {
          announcement: { enabled: true, title: 'hello', body: 'world' },
        },
      },
    },
    upsertScopedAppConfig: async () => ({}),
  }),
}));

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    BAICodeEditor: () =>
      React.createElement('div', { 'data-testid': 'code-editor' }),
  };
});

const previewLabel = () => screen.getByText('summary.AnnouncementPreview');
// The two-pane row: label -> column -> row. It carries the visibility gate, and
// that gate must not delete BAIFlex's own `display: flex` (which would stack the
// editor and the preview instead of placing them side by side).
const bodyRow = () => previewLabel().parentElement!.parentElement!;
const publishButton = () =>
  screen.getByRole('button', { name: 'button.Publish' });

const renderModal = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <RelayEnvironmentProvider environment={createMockEnvironment()}>
      <QueryClientProvider client={queryClient}>
        <AnnouncementEditModal open onRequestClose={vi.fn()} />
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
};

describe('AnnouncementEditModal', () => {
  it('shows the editor beside the preview once the announcement is read', async () => {
    renderModal();

    await screen.findByTestId('code-editor');
    expect(previewLabel()).toBeVisible();
    expect(publishButton()).not.toHaveAttribute('aria-disabled');
    expect(bodyRow()).toHaveStyle({ display: 'flex' });
  });
});
