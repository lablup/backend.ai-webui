/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import '../../../../../__test__/resizeObserver.mock.js';
import type { ProjectResourceGroupWarningIconTestQuery } from '../../../../__generated__/ProjectResourceGroupWarningIconTestQuery.graphql';
import ProjectResourceGroupWarningIcon from './ProjectResourceGroupWarningIcon';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  BAIClientProvider,
  BAIProjectSettingModal,
  BAIProjectSettingQuery,
  type BAIProjectSettingModalQuery,
} from 'backend.ai-ui';
import { type ComponentProps, Suspense } from 'react';
import {
  graphql,
  loadQuery,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const PROJECT_ID = '11111111-1111-1111-1111-111111111111';

const Rows: React.FC<{ queryRef?: SettingQueryRef }> = ({ queryRef }) => {
  const data = useLazyLoadQuery<ProjectResourceGroupWarningIconTestQuery>(
    graphql`
      query ProjectResourceGroupWarningIconTestQuery($projectId: UUID!)
      @relay_test_operation {
        adminProjectFairShare(resourceGroupName: "gpu", projectId: $projectId) {
          ...ProjectResourceGroupWarningIconFragment
        }
        group_node(id: "node") {
          ...BAIProjectSettingModalFragment
        }
      }
    `,
    { projectId: PROJECT_ID },
  );
  if (queryRef)
    return (
      <BAIProjectSettingModal
        open
        queryRef={queryRef}
        projectFragment={data.group_node ?? null}
      />
    );
  return data.adminProjectFairShare ? (
    <ProjectResourceGroupWarningIcon
      projectFairShareFrgmt={data.adminProjectFairShare}
    />
  ) : null;
};
type SettingQueryRef = ComponentProps<
  typeof BAIProjectSettingModal
>['queryRef'];

const DATA: Record<string, object> = {
  ProjectResourceGroupWarningIconTestQuery: {
    adminProjectFairShare: {
      id: 'fair-share',
      projectId: PROJECT_ID,
      domainName: 'default',
      resourceGroupName: 'gpu',
    },
    group_node: {
      id: 'node',
      row_id: PROJECT_ID,
      name: 'e2e-project',
      description: '',
      is_active: true,
      total_resource_slots: '{}',
      allowed_vfolder_hosts: '{}',
      integration_id: null,
      resource_policy: 'default',
      type: 'GENERAL',
      container_registry: '{}',
      scaling_groups: ['default'],
    },
  },
  ProjectResourceGroupWarningIconQuery: {
    group: { id: PROJECT_ID, scaling_groups: ['default'] },
    domain: { scaling_groups: [] },
  },
  BAIProjectSettingModalQuery: {
    vfolder_host_permissions: { vfolder_host_permission_list: [] },
  },
  // The manager answers `modify_group` before it changes the resource groups.
  BAIProjectSettingModalModifyMutation: {
    modify_group: {
      ok: true,
      msg: '',
      group: { id: PROJECT_ID, scaling_groups: ['default'] },
    },
    disassociate_all_scaling_groups_with_group: { ok: true, msg: '' },
    associate_scaling_groups_with_user_group: { ok: true, msg: '' },
  },
};

const setup = () => {
  const environment = createMockEnvironment();
  const requested: Array<string> = [];
  const answerAll = async () => {
    for (let round = 0; round < 10; round += 1) {
      await act(async () => {
        environment.mock.getAllOperations().forEach((operation) => {
          const { name } = operation.request.node.params;
          requested.push(name);
          environment.mock.resolve(operation, {
            data: (DATA[name] ?? {
              adminResourceGroups: { count: 0, edges: [] },
              project_resource_policies: [],
            }) as never,
          });
        });
      });
    }
  };
  const show = async (queryRef?: SettingQueryRef) => {
    const view = await act(async () =>
      render(
        <RelayEnvironmentProvider environment={environment}>
          <BAIClientProvider
            clientPromise={Promise.resolve({
              vfolder: {
                list_hosts: async () => ({ allowed: [] }),
                list_all_hosts: async () => ({ allowed: [] }),
              },
            } as never)}
            anonymousClientFactory={() => ({}) as never}
          >
            <QueryClientProvider client={new QueryClient()}>
              <Suspense fallback="loading">
                <Rows queryRef={queryRef} />
              </Suspense>
            </QueryClientProvider>
          </BAIClientProvider>
        </RelayEnvironmentProvider>,
      ),
    );
    await answerAll();
    return view;
  };
  const openModal = () =>
    show(
      loadQuery<BAIProjectSettingModalQuery>(
        environment,
        BAIProjectSettingQuery,
        {},
      ),
    );
  const iconRequests = () =>
    requested.filter((name) => name === 'ProjectResourceGroupWarningIconQuery')
      .length;
  return { show, openModal, answerAll, iconRequests };
};

describe('ProjectResourceGroupWarningIcon', () => {
  it('requests nothing when the row is shown again', async () => {
    const { show, iconRequests } = setup();
    (await show()).unmount();
    expect(iconRequests()).toBe(1);
    await show();
    expect(iconRequests()).toBe(1);
  });

  it("requests again after the project's resource groups were saved", async () => {
    const { show, openModal, answerAll, iconRequests } = setup();
    (await show()).unmount();
    const modal = await openModal();
    await userEvent.click(await screen.findByRole('button', { name: 'OK' }));
    await answerAll();
    modal.unmount();
    await show();
    expect(iconRequests()).toBe(2);
  });
});
