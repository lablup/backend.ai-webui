/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useUnblockUserLogin } from './useUnblockUserLogin';
import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const messageSuccess = vi.fn();
const messageError = vi.fn();

vi.mock('../app-shim', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: {
          success: messageSuccess,
          error: messageError,
        },
        modal: {},
      }),
    },
  };
});

let environment: RelayMockEnvironment;

const USER_ID = '11111111-1111-4111-8111-111111111111';

const renderUnblock = () =>
  renderHook(() => useUnblockUserLogin(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <RelayEnvironmentProvider environment={environment}>
        {children}
      </RelayEnvironmentProvider>
    ),
  });

beforeEach(() => {
  environment = createMockEnvironment();
  vi.clearAllMocks();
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

describe('useUnblockUserLogin', () => {
  it('clears the block of the user by id', async () => {
    const { result } = renderUnblock();
    let done!: Promise<void>;
    act(() => {
      done = result.current(USER_ID);
    });
    const operation = environment.mock.getMostRecentOperation();
    act(() => {
      environment.mock.resolve(operation, {
        data: { unblockUserLogin: { id: 'user-id' } },
      });
    });
    await done;

    expect(operation.request.variables).toEqual({ id: USER_ID });
    expect(messageSuccess).toHaveBeenCalledWith('credential.LoginUnblocked');
  });

  it.each(FAILURES)('shows $name', async ({ error, shown }) => {
    const { result } = renderUnblock();
    let done!: Promise<void>;
    act(() => {
      done = result.current(USER_ID);
    });
    act(() => {
      environment.mock.rejectMostRecentOperation(error);
    });
    await done;

    expect(messageError).toHaveBeenCalledWith(shown);
    expect(messageSuccess).not.toHaveBeenCalled();
  });
});
