/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import SessionSchedulingHistoryModal from './SessionSchedulingHistoryModal';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

describe('SessionSchedulingHistoryModal', () => {
  it('reads on open without suspending the screen behind it', async () => {
    const environment = createMockEnvironment();
    const tree = (open: boolean) => (
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback="page fallback">
          <span>page content</span>
          <SessionSchedulingHistoryModal sessionId="session-1" open={open} />
        </Suspense>
      </RelayEnvironmentProvider>
    );
    const { rerender } = render(tree(false));
    expect(environment.mock.getAllOperations()).toHaveLength(0);

    await act(async () => rerender(tree(true)));
    expect(screen.getByText('page content')).toBeVisible();
    expect(screen.queryByText('page fallback')).not.toBeInTheDocument();

    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          TransitionHistoryPage: () => ({
            totalCount: 1,
            items: [{ id: 'history-1', message: 'no agent' }],
          }),
        }),
      );
    });
    expect(screen.getByText('no agent')).toBeInTheDocument();
  });
});
