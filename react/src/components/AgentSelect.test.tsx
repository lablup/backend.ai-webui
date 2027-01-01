/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../__test__/fakeResourceGroups';
import '../../__test__/matchMedia.mock.js';
import AgentSelect from './AgentSelect';
import { render, waitFor } from '@testing-library/react';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project-name' }),
  useCurrentScope: () => ({
    resourceGroup: null,
    project: { projectIds: ['project-id'] },
    domain: { domainName: 'default' },
  }),
}));

const GROUPS: FakeResourceGroup[] = [
  { name: 'project-only', usable: false },
  { name: 'shared', usable: true },
];

const scopeOfAgents = async (resourceGroup: string) => {
  const environment = createMockEnvironment();
  const scopes: unknown[] = [];
  _.times(3, () =>
    environment.mock.queueOperationResolver((operation) => {
      if (operation.request.node.params.name === 'AgentSelectPaginatedQuery') {
        scopes.push(operation.request.variables.scope);
      }
      return MockPayloadGenerator.generate(operation, {
        ...fakeResourceGroupResolvers(GROUPS),
        AgentPage: () => ({ items: [], totalCount: 0 }),
      });
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <AgentSelect resourceGroup={resourceGroup} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await waitFor(() => expect(scopes.length).toBeGreaterThan(0));
  return _.last(scopes);
};

describe('AgentSelect', () => {
  it('lists the agents of the chosen usable resource group', async () => {
    expect(await scopeOfAgents('shared')).toEqual({
      resourceGroupIds: ['shared-id'],
    });
  });

  it('keeps the project scope for a group linked to the project only', async () => {
    expect(await scopeOfAgents('project-only')).toEqual({
      projectIds: ['project-id'],
    });
  });
});
