/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { waitForMountableVFolder } from './waitForMountableVFolder';
import type { Environment } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

type Answer = { mountable: boolean; state?: string };

const FOLDER_ID = 'new-folder-id';

const setup = (answers: Array<Answer>) => {
  const environment = createMockEnvironment();
  // A queued resolver answers one operation, so every poll gets its own.
  answers.forEach((answer) => {
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        VFolderPage: (context) => {
          if (context.alias === 'mountable') {
            return { items: answer.mountable ? [{ entityId: FOLDER_ID }] : [] };
          }
          return {
            items: [{ entityId: FOLDER_ID, state: answer.state ?? 'CREATING' }],
          };
        },
      }),
    );
  });
  return environment as unknown as Environment;
};

const options = {
  scope: { userIds: ['user-id'], projectIds: ['project-id'] },
  mountableHosts: ['volume-id'],
  isCancelled: () => false,
  intervalMs: 5,
  timeoutMs: 500,
};

describe('waitForMountableVFolder', () => {
  it('resolves ready once the mount input lookup finds the new folder', async () => {
    const env = setup([
      { mountable: false },
      { mountable: false },
      { mountable: true, state: 'READY' },
    ]);
    await expect(
      waitForMountableVFolder(env, FOLDER_ID, options),
    ).resolves.toBe('ready');
  });

  it('resolves failed when the folder is deleted before it is ready', async () => {
    const env = setup([{ mountable: false, state: 'DELETED' }]);
    await expect(
      waitForMountableVFolder(env, FOLDER_ID, options),
    ).resolves.toBe('failed');
  });

  it('resolves timeout when the folder never becomes mountable', async () => {
    const env = setup(
      Array.from({ length: 200 }, () => ({ mountable: false })),
    );
    await expect(
      waitForMountableVFolder(env, FOLDER_ID, { ...options, timeoutMs: 30 }),
    ).resolves.toBe('timeout');
  });

  it('resolves cancelled when the launcher no longer shows the project', async () => {
    const env = setup([{ mountable: true, state: 'READY' }]);
    await expect(
      waitForMountableVFolder(env, FOLDER_ID, {
        ...options,
        isCancelled: () => true,
      }),
    ).resolves.toBe('cancelled');
  });
});
