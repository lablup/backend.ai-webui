/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import LaunchMultipleSessionsModal from './LaunchMultipleSessionsModal';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const remaining = vi.hoisted(() => ({ sessions: 5, cpu: 100 }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: object) =>
      options ? `${key} ${JSON.stringify(options)}` : key,
  }),
}));
vi.mock('../../../hooks/hooksUsingRelay', () => ({
  useCurrentResourcePolicyLazyLoadQuery: () => [
    { sessionLimitAndRemaining: { max: 10, remaining: remaining.sessions } },
  ],
}));
vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project' }),
}));
vi.mock('../../../hooks/useResourceLimitAndRemaining', () => ({
  useResourceLimitAndRemaining: () => [
    { remaining: { cpu: remaining.cpu, accelerators: {} } },
  ],
}));

const QUOTA_WARNING = /LaunchMultipleSessionsQuotaWarning/;
const RESOURCE_WARNING = 'session.launcher.EnqueueComputeSessionWarning';

/** Types the session count into a modal of 1-CPU containers, 4 per session. */
const enterSessionCount = async (count: number) => {
  const onRequestClose = vi.fn();
  render(
    <LaunchMultipleSessionsModal
      open
      resource={{ cpu: 1, mem: '1g', shmem: '64m', accelerator: 0 }}
      clusterSize={4}
      clusterMode="single-node"
      ResourcePreview={() => null}
      onRequestClose={onRequestClose}
    />,
  );
  const input = screen.getByRole('spinbutton');
  await userEvent.clear(input);
  await userEvent.type(input, `${count}`);
  // Starting validates every rule; warnings do not block it.
  await userEvent.click(
    screen.getByRole('button', { name: 'session.launcher.Start' }),
  );
  await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(count));
};

describe('LaunchMultipleSessionsModal', () => {
  it('compares the session count, not the container count, with the session quota', async () => {
    Object.assign(remaining, { sessions: 5, cpu: 100 });
    await enterSessionCount(2);
    expect(screen.queryByText(QUOTA_WARNING)).not.toBeInTheDocument();
  });

  it('warns with the session count when it exceeds the session quota', async () => {
    Object.assign(remaining, { sessions: 5, cpu: 100 });
    await enterSessionCount(6);
    expect(await screen.findByText(QUOTA_WARNING)).toHaveTextContent(
      '{"requested":6,"remaining":5}',
    );
  });

  it('warns when the containers of all sessions exceed the remaining resources', async () => {
    Object.assign(remaining, { sessions: 5, cpu: 7 });
    await enterSessionCount(2);
    expect(await screen.findByText(RESOURCE_WARNING)).toBeInTheDocument();
  });

  it('does not warn when the containers of all sessions fit the remaining resources', async () => {
    Object.assign(remaining, { sessions: 5, cpu: 8 });
    await enterSessionCount(2);
    expect(screen.queryByText(RESOURCE_WARNING)).not.toBeInTheDocument();
  });
});
