/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import QuotaSettingModal from './QuotaSettingModal';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const { messageError } = vi.hoisted(() => ({ messageError: vi.fn() }));

vi.mock('../../../app-shim', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../app-shim')>();
  return {
    ...originalModule,
    message: { error: messageError, success: vi.fn() },
  };
});

vi.mock('backend.ai-ui', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    BAISelect: (props: { onChange: (value: string) => void }) => (
      <button type="button" onClick={() => props.onChange('policy-id')}>
        pick policy
      </button>
    ),
  };
});

const FAILURES = [
  {
    name: 'the reason the server gave',
    error: Object.assign(new Error('No data returned for operation `x`.'), {
      source: { errors: [{ message: 'refused by the server' }] },
    }),
    shown: 'refused by the server',
  },
  {
    name: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

describe('QuotaSettingModal failed save', () => {
  it.each(FAILURES)('shows $name', async ({ error, shown }) => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <QuotaSettingModal
          open
          scopeType="user"
          scopeEntityId="user-id"
          scopeName="user@example.com"
          onRequestClose={vi.fn()}
        />
      </RelayEnvironmentProvider>,
    );

    await user.click(
      await screen.findByRole('button', { name: 'pick policy' }),
    );
    await user.click(screen.getByRole('button', { name: 'OK' }));
    act(() => {
      environment.mock.rejectMostRecentOperation(error);
    });

    expect(messageError).toHaveBeenCalledWith(shown);
    messageError.mockClear();
  });
});
