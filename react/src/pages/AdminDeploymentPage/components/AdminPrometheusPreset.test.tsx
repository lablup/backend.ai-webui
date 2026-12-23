import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminPrometheusPresetQuery as QueryType } from '../../../__generated__/AdminPrometheusPresetQuery.graphql';
import AdminPrometheusPreset, {
  AdminPrometheusPresetQuery,
} from './AdminPrometheusPreset';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  loadQuery,
  RelayEnvironmentProvider,
  type PreloadedQuery,
} from 'react-relay';
import { createOperationDescriptor, getRequest } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => 'admin',
}));

vi.mock(
  '../../../components/AutoUpdateFetchKeyButton',
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    default: () => null,
  }),
);

const preset = (name: string, entityId: string) => ({
  entityId,
  name,
  description: null,
  categoryId: null,
  metricName: 'm',
  queryTemplate: `sum(${name})`,
  timeWindow: null,
  filterLabels: [],
  groupLabels: [],
  targetType: 'SESSION',
  rank: 0,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  category: null,
});

const FIRST = preset('first', '00000000-0000-0000-0000-000000000001');
const SECOND = preset('second', '00000000-0000-0000-0000-000000000002');

describe('AdminPrometheusPreset', () => {
  it('saves the preset the editor opened with after the list is reordered', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    const variables = { limit: 10, offset: 0 };
    const operation = createOperationDescriptor(
      getRequest(AdminPrometheusPresetQuery),
      variables,
    );
    const commitList = (items: Array<typeof FIRST>) =>
      act(() => {
        environment.commitPayload(operation, {
          adminMetricPresets: { totalCount: 2, items },
        });
      });
    commitList([FIRST, SECOND]);
    environment.retain(operation);
    const queryRef = loadQuery<QueryType>(
      environment,
      AdminPrometheusPresetQuery,
      variables,
      { fetchPolicy: 'store-only' },
    ) as PreloadedQuery<QueryType>;
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <AdminPrometheusPreset
            queryRef={queryRef}
            onReload={vi.fn()}
            tableSettings={{}}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Query: () => ({ adminMetricPresetCategories: { items: [] } }),
      }),
    );

    await screen.findByText('second');
    await user.click(
      screen.getAllByRole('button', {
        name: 'comp:BAINameActionCell.MoreActions',
      })[0],
    );
    await user.click(
      await screen.findByRole('menuitem', { name: /button\.Edit/ }),
    );
    const name = await screen.findByRole('textbox', {
      name: 'prometheusQueryPreset.Name',
    });
    expect(name).toHaveValue('first');

    commitList([SECOND, FIRST]);
    await user.clear(name);
    await user.type(name, 'renamed');
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.variables,
      ).toEqual({ id: FIRST.entityId, input: { name: 'renamed' } }),
    );
  });
});
