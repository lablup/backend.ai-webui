/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentRevisionHistoryTab from './DeploymentRevisionHistoryTab';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: object) =>
      options ? `${key}:${JSON.stringify(options)}` : key,
  }),
}));
vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useSuspendedBackendaiClient: () => ({ user_uuid: 'user-id' }),
  useWebUINavigate: () => vi.fn(),
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
}));
vi.mock('../../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({
    personalProject: { id: 'personal-project-id', name: 'me' },
  }),
}));
vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
  useHasStoredUserSetting: () => false,
}));
vi.mock('../hooks/useActivateDeploymentRevision', () => ({
  useActivateDeploymentRevision: () => vi.fn(),
}));
// The tab preloads the modal's preset count query, so the query stays the real one.
vi.mock('./DeploymentAddRevisionModal', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./DeploymentAddRevisionModal')>()),
  default: () => null,
}));
vi.mock('../../../components/DeploymentRevisionDetailDrawer', () => ({
  default: () => null,
}));

const revisionNode = (
  revisionNumber: number,
  preset: { id: string; name: string | null } | null,
) => ({
  id: `revision-${revisionNumber}`,
  fieldId: `00000000-0000-4000-8000-00000000000${revisionNumber}`,
  revisionNumber,
  revisionPresetId: preset?.id ?? null,
  revisionPreset: preset?.name ? { name: preset.name } : null,
});

const Harness = () => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentRevisionHistoryTabTestQuery @relay_test_operation {
        deployment(id: "deployment-0000") {
          id
          ...DeploymentRevisionHistoryTab_deployment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentRevisionHistoryTab
      deploymentFrgmt={data.deployment}
      deploymentId={data.deployment.id}
    />
  );
};

describe('DeploymentRevisionHistoryTab settings source (#12031)', () => {
  it('names the preset of each revision, or says it was set directly', async () => {
    const environment = createMockEnvironment();
    const resolveDeployment = (operation: OperationDescriptor) =>
      MockPayloadGenerator.generate(operation, {
        ModelDeployment: () => ({
          currentRevisionId: '00000000-0000-4000-8000-000000000003',
          deployingRevisionId: null,
          metadata: { status: 'READY', projectId: 'project-id' },
          revisionHistory: {
            count: 3,
            edges: [
              {
                node: revisionNode(3, {
                  id: 'preset-id',
                  name: 'vLLM default',
                }),
              },
              { node: revisionNode(2, { id: 'hidden-preset-id', name: null }) },
              { node: revisionNode(1, null) },
            ],
          },
        }),
      });
    // The queue drops every copy of a resolver it used, so each request gets its own.
    environment.mock.queueOperationResolver((op) => resolveDeployment(op));
    environment.mock.queueOperationResolver((op) => resolveDeployment(op));
    render(
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <NuqsTestingAdapter searchParams="">
            <Suspense fallback={null}>
              <Harness />
            </Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>,
    );

    expect(
      await screen.findByRole('columnheader', {
        name: /deployment\.revisionSettings\.SettingsSource/,
      }),
    ).toBeInTheDocument();
    const rowOf = (revisionNumber: number) =>
      screen
        .getAllByRole('row')
        .find((row) => within(row).queryByText(`#${revisionNumber}`))!;
    expect(
      within(rowOf(3)).getByText(
        'deployment.revisionSettings.BasedOnPreset:{"name":"vLLM default"}',
      ),
    ).toBeInTheDocument();
    expect(
      within(rowOf(2)).getByText(
        'deployment.revisionSettings.BasedOnUnnamedPreset',
      ),
    ).toBeInTheDocument();
    expect(
      within(rowOf(1)).getByText('deployment.revisionSettings.SetDirectly'),
    ).toBeInTheDocument();
    // The existing row actions stay.
    expect(
      within(rowOf(1)).getByRole('button', { name: 'deployment.Apply' }),
    ).toBeInTheDocument();
  });
});
