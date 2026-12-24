/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { KeypairSettingModalTestQuery } from '../../../__generated__/KeypairSettingModalTestQuery.graphql';
import KeypairSettingModal from './KeypairSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { Suspense, useState } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
}));

// The pickers run their own queries; the save flow only needs their form values.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIScopedUserSelect: ({ onChange }: { onChange?: (id: string) => void }) => (
    <button onClick={() => onChange?.('user-1')}>pick user</button>
  ),
}));
vi.mock('./KeypairResourcePolicySelect', () => ({
  default: ({
    value,
    onChange,
  }: {
    value?: string;
    onChange?: (name: string) => void;
  }) => (
    <button onClick={() => onChange?.('gpu-policy')}>policy: {value}</button>
  ),
}));

const Harness: React.FC<{
  mode: 'create' | 'update';
  onRequestClose: (success: boolean) => void;
}> = ({ mode, onRequestClose }) => {
  const { keypair } = useLazyLoadQuery<KeypairSettingModalTestQuery>(
    graphql`
      query KeypairSettingModalTestQuery @relay_test_operation {
        keypair {
          ...KeypairSettingModalFragment
        }
      }
    `,
    {},
  );
  const [open, setOpen] = useState(true);
  return (
    <BAIUnmountAfterClose>
      <KeypairSettingModal
        keypairSettingModalFrgmt={mode === 'update' ? keypair : null}
        open={open}
        onRequestClose={(success) => {
          onRequestClose(success);
          setOpen(false);
        }}
      />
    </BAIUnmountAfterClose>
  );
};

const RATE_LIMIT = 'credential.RateLimitFor15min';

describe.each([
  { mode: 'create' as const, submit: 'button.Create' },
  { mode: 'update' as const, submit: 'button.Save' },
])('KeypairSettingModal: $mode (#11799)', ({ mode, submit }) => {
  const fillAndSubmit = async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        KeyPair: () => ({
          access_key: 'AKTEST',
          rate_limit: 30000,
          resource_policy: 'default',
        }),
      }),
    );
    const onRequestClose = vi.fn();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness mode={mode} onRequestClose={onRequestClose} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    if (mode === 'create') {
      await user.click(screen.getByRole('button', { name: 'pick user' }));
    }
    await user.click(screen.getByRole('button', { name: /^policy/ }));
    const rateLimit = screen.getByRole('spinbutton', { name: RATE_LIMIT });
    await user.clear(rateLimit);
    await user.type(rateLimit, '12345');
    await user.click(screen.getByRole('button', { name: submit }));
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    return { user, environment, onRequestClose };
  };
  type Environment = ReturnType<typeof createMockEnvironment>;

  const succeed = (environment: Environment) =>
    act(async () =>
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation),
      ),
    );
  const payloadField =
    mode === 'create' ? 'adminCreateKeypairV2' : 'adminUpdateKeypairV2';
  const failures = {
    'the payload is null': (environment: Environment) =>
      environment.mock.resolveMostRecentOperation({
        data: { [payloadField]: null },
        errors: [{ message: 'policy not allowed' }] as never,
      }),
    'the request is rejected': (environment: Environment) =>
      environment.mock.rejectMostRecentOperation(
        Object.assign(new Error('No data returned for operation `X`'), {
          source: { errors: [{ message: 'policy not allowed' }] },
        }),
      ),
  };

  beforeEach(() => {
    message.success.mockReset();
    message.error.mockReset();
  });

  it('closes after a successful save', async () => {
    const { environment, onRequestClose } = await fillAndSubmit();
    await succeed(environment);

    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(Object.entries(failures))(
    'keeps the input and shows the error when %s',
    async (_name, fail) => {
      const { environment, onRequestClose } = await fillAndSubmit();
      await act(async () => fail(environment));

      expect(message.error).toHaveBeenCalledExactlyOnceWith(
        'policy not allowed',
      );
      expect(onRequestClose).not.toHaveBeenCalled();
      expect(
        screen.getByRole('spinbutton', { name: RATE_LIMIT }),
      ).toHaveDisplayValue('12345');
      expect(
        screen.getByRole('button', { name: 'policy: gpu-policy' }),
      ).toBeInTheDocument();
    },
  );

  it.each(Object.entries({ 'the save succeeds': undefined, ...failures }))(
    'stays closed when cancelled before %s',
    async (_name, fail) => {
      const { user, environment } = await fillAndSubmit();
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      if (fail) await act(async () => fail(environment));
      else await succeed(environment);

      expect(fail ? message.error : message.success).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
  );
});
