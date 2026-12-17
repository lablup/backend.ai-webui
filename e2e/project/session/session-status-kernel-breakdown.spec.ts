// spec: covers the multi-node kernel breakdown hover card from #9648 (FR-3924)
//
// A cluster session only sits in CREATING/TERMINATING for seconds on a live
// cluster, so the session list is mocked: one 3-kernel session mid-startup and
// one single-node session, both CREATING so the single-node case reaches the
// kernel-count guard rather than the phase guard.
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import {
  createMockKernel,
  createMockSessionNode,
  globalIdOf,
  sessionListMockResponse,
} from '../../mocks/session/session-list-mock';
import { loginAsUser, navigateTo } from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

const MULTI_NODE_SESSION_NAME = 'e2e-mock-multi-node-creating';
const SINGLE_NODE_SESSION_NAME = 'e2e-mock-single-node-creating';
const RESCHEDULED_REASON =
  'This session was preempted and returned to the queue; it will be scheduled again automatically.';

function mockSessionNode(
  key: string,
  name: string,
  state: string,
  kernelStatuses: ReadonlyArray<string>,
  overrides: Record<string, unknown> = {},
) {
  const uuid = `77777777-7777-4777-8777-0000000000${key === 'multi' ? '01' : '02'}`;
  return createMockSessionNode({
    id: globalIdOf('Session', uuid),
    entityId: uuid,
    name,
    state,
    desiredState: 'RUNNING',
    clusterMode: kernelStatuses.length > 1 ? 'MULTI_NODE' : 'SINGLE_NODE',
    clusterSize: kernelStatuses.length,
    kernels: {
      __typename: 'KernelPage',
      items: kernelStatuses.map((kernelState, index) =>
        createMockKernel({ state: kernelState }, index),
      ),
    },
    ...overrides,
  });
}

async function openSessionListWithMockedSessions(page: Page) {
  await setupGraphQLMocks(page, {
    ComputeSessionListPageQuery: () =>
      sessionListMockResponse([
        mockSessionNode('multi', MULTI_NODE_SESSION_NAME, 'CREATING', [
          'RUNNING',
          'CREATING',
          'PREPARING',
        ]),
        mockSessionNode('single', SINGLE_NODE_SESSION_NAME, 'CREATING', [
          'CREATING',
        ]),
      ]),
    // The reason in the tooltip is the message of the latest state transition.
    SessionStatusBadgeReasonQuery: () => ({
      scopedTransitionHistories: {
        __typename: 'TransitionHistoryPage',
        items: [
          {
            __typename: 'TransitionHistory',
            id: btoa('TransitionHistory:mock-reason-001'),
            toState: 'PENDING',
            errorCode: null,
            message: RESCHEDULED_REASON,
            createdAt: '2025-06-01T10:00:00+00:00',
          },
        ],
      },
    }),
  });
  await navigateTo(page, 'session');
}

function statusBadgeOf(page: Page, sessionName: string, status: string) {
  return page
    .getByRole('row')
    .filter({
      has: page.getByRole('button', { name: sessionName, exact: true }),
    })
    .getByText(status, { exact: true });
}

test.describe(
  'Session status badge - kernel breakdown hover card',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await loginAsUser(page, request);
    });

    test('User can see the per-kernel status breakdown when hovering a creating multi-node session badge', async ({
      page,
    }) => {
      await openSessionListWithMockedSessions(page);

      const badge = statusBadgeOf(page, MULTI_NODE_SESSION_NAME, 'CREATING');
      await expect(badge).toBeVisible({ timeout: 15000 });
      await badge.hover();

      const breakdown = page.getByRole('group', {
        name: 'Kernel startup progress',
      });
      await expect(breakdown).toBeVisible();
      await expect(breakdown.getByText('1 / 3', { exact: true })).toBeVisible();

      // The bar draws only non-empty buckets; the legend lists every bucket
      // of the creating phase, PULLING and PENDING at zero. A PREPARING kernel
      // counts in the CREATING bucket.
      for (const status of ['RUNNING', 'CREATING']) {
        await expect(
          breakdown.getByTestId(`kernel-progress-segment-${status}`),
        ).toBeVisible();
      }
      for (const status of ['PULLING', 'PENDING']) {
        await expect(
          breakdown.getByTestId(`kernel-progress-segment-${status}`),
        ).toHaveCount(0);
      }
      for (const [status, count] of [
        ['RUNNING', '1'],
        ['CREATING', '2'],
        ['PULLING', '0'],
        ['PENDING', '0'],
      ]) {
        const legendRow = breakdown
          .getByText(status, { exact: true })
          .locator('xpath=../..');
        await expect(legendRow).toHaveText(
          new RegExp(`^${status}\\s*${count}$`),
        );
      }
    });

    test('User can see the status reason tooltip but no kernel breakdown when hovering a creating single-node session badge', async ({
      page,
    }) => {
      await openSessionListWithMockedSessions(page);

      const badge = statusBadgeOf(page, SINGLE_NODE_SESSION_NAME, 'CREATING');
      await expect(badge).toBeVisible({ timeout: 15000 });
      await badge.hover();

      await expect(
        page.getByRole('tooltip').getByText(RESCHEDULED_REASON),
      ).toBeVisible();
      await expect(
        page.getByRole('group', { name: 'Kernel startup progress' }),
      ).toHaveCount(0);
    });
  },
);
