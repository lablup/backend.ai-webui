/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { UserInfoModalTestQuery } from '../../../__generated__/UserInfoModalTestQuery.graphql';
import UserInfoModal from './UserInfoModal';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
}));

const Harness = () => {
  const { user_v2 } = useLazyLoadQuery<UserInfoModalTestQuery>(
    graphql`
      query UserInfoModalTestQuery @relay_test_operation {
        user_v2: user(id: "u1") {
          ...UserInfoModalFragment
        }
      }
    `,
    {},
  );
  return (
    <UserInfoModal open userInfoFrgmt={user_v2} onRequestClose={vi.fn()} />
  );
};

describe('UserInfoModal', () => {
  it('shows a deleted user whose purge is requested as deleting', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        User: () => ({ state: 'DELETED', desiredState: 'PURGED' }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Harness />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(await screen.findByText('general.Deleting')).toBeInTheDocument();
    expect(screen.queryByText('credential.Deleted')).not.toBeInTheDocument();
  });
});
