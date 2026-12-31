/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentRevisionCard from './DeploymentRevisionCard';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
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
vi.mock('./DeploymentCurrentRevisionTab', () => ({ default: () => null }));
vi.mock('./DeploymentRevisionHistoryTab', () => ({ default: () => null }));
vi.mock('./DeploymentAuditLogTab', () => ({ default: () => null }));

const CardHarness = (props: {
  addRevisionDisabledReason?: string;
  onAddRevision: () => Promise<void>;
  onEditRevision: (source: unknown) => void;
}) => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentRevisionCardActionsTestQuery @relay_test_operation {
        deployment(id: "deployment-0000") {
          ...DeploymentRevisionCard_deployment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentRevisionCard
      deploymentFrgmt={data.deployment}
      revisionFetchKey="initial"
      {...props}
    />
  );
};

const renderCard = (
  currentRevision: Record<string, unknown> | null,
  addRevisionDisabledReason?: string,
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({ currentRevision }),
    }),
  );
  const onAddRevision = vi.fn(async () => {});
  const onEditRevision = vi.fn();
  render(
    <NuqsTestingAdapter>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <CardHarness
            addRevisionDisabledReason={addRevisionDisabledReason}
            onAddRevision={onAddRevision}
            onEditRevision={onEditRevision}
          />
        </Suspense>
      </RelayEnvironmentProvider>
    </NuqsTestingAdapter>,
  );
  return { onAddRevision, onEditRevision };
};

describe('DeploymentRevisionCard (#12032)', () => {
  it('offers Edit Settings from the current revision when there is one', async () => {
    const user = userEvent.setup();
    const { onAddRevision, onEditRevision } = renderCard({ id: 'revision-7' });

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.editSettings.EditSettings',
      }),
    );
    expect(
      screen.queryByRole('button', { name: 'deployment.AddRevision' }),
    ).not.toBeInTheDocument();
    expect(onEditRevision).toHaveBeenCalledTimes(1);
    // The whole revision, with no group: the editor opens on the first one.
    expect(onEditRevision.mock.calls[0]).toHaveLength(1);
    expect(onEditRevision.mock.calls[0][0]).toMatchObject({ id: 'revision-7' });
    expect(onAddRevision).not.toHaveBeenCalled();
  });

  it('offers Add Revision when the deployment has no current revision', async () => {
    const user = userEvent.setup();
    const { onAddRevision, onEditRevision } = renderCard(null);

    await user.click(
      await screen.findByRole('button', { name: 'deployment.AddRevision' }),
    );
    expect(
      screen.queryByRole('button', {
        name: 'deployment.editSettings.EditSettings',
      }),
    ).not.toBeInTheDocument();
    expect(onAddRevision).toHaveBeenCalledTimes(1);
    expect(onEditRevision).not.toHaveBeenCalled();
  });

  it('disables the primary action with the reason the page gives', async () => {
    const user = userEvent.setup();
    const { onEditRevision } = renderCard(
      { id: 'revision-7' },
      'deployment.DeploymentStopped',
    );

    const editSettings = await screen.findByRole('button', {
      name: 'deployment.editSettings.EditSettings',
    });
    expect(editSettings).toHaveAttribute('aria-disabled', 'true');
    await user.click(editSettings);
    expect(onEditRevision).not.toHaveBeenCalled();
  });
});
