/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useBackendAIAppLauncherTestQuery } from '../__generated__/useBackendAIAppLauncherTestQuery.graphql';
import { useBackendAIAppLauncher } from './useBackendAIAppLauncher';
import { act, render } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('.', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('./useRouteScope', () => ({ useProjectPath: () => () => '/session' }));
vi.mock('./useAppTemplate', () => ({
  useSuspendedAppTemplateConfig: () => ({ appTemplate: {} }),
}));

describe('useBackendAIAppLauncher launchApp', () => {
  it('rejects with the server sentence alone on a permission error', async () => {
    let launchApp: ReturnType<typeof useBackendAIAppLauncher>['launchApp'];
    const Probe = () => {
      const data = useLazyLoadQuery<useBackendAIAppLauncherTestQuery>(
        graphql`
          query useBackendAIAppLauncherTestQuery @relay_test_operation {
            session(id: "session") {
              ...useBackendAIAppLauncherFragment
            }
          }
        `,
        {},
      );
      launchApp = useBackendAIAppLauncher(data.session).launchApp;
      return null;
    };
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    await act(async () => {
      render(
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <Probe />
          </Suspense>
        </RelayEnvironmentProvider>,
      );
    });

    const rejection = launchApp!({ app: 'ttyd' }).catch((error) => error);
    await act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: null,
        errors: [{ message: 'permission denied: ingress create' }],
      } as never);
    });
    const error = await rejection;

    expect(error.message).toBe('permission denied: ingress create');
    // Nothing of the response rides along: no `source`, no `cause`.
    expect(Object.keys(error)).toEqual([]);
    expect(error.cause).toBeUndefined();
  });
});
