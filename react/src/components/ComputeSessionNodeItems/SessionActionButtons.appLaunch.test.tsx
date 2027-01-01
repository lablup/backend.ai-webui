/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { SessionActionButtonsAppLaunchTestQuery } from '../../__generated__/SessionActionButtonsAppLaunchTestQuery.graphql';
import {
  notificationListState,
  useBAINotificationEffect,
} from '../../hooks/useBAINotification';
import SessionActionButtons from './SessionActionButtons';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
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
const actAs = vi.hoisted(() => ({ target: null as object | null }));
vi.mock('../../helper/actAs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../helper/actAs')>()),
  getActAsTarget: () => actAs.target,
}));
vi.mock('../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => () => '/session',
}));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [false, vi.fn()],
}));
vi.mock('../../hooks/backendai', () => ({
  useCurrentUserInfo: () => [{ uuid: 'me' }, vi.fn()],
}));
vi.mock('../../hooks/useAppTemplate', () => {
  const template = (name: string, title: string, redirect: string) => [
    { name, title, redirect, src: '', category: '' },
  ];
  return {
    useSuspendedAppTemplateConfig: () => ({
      hideAppsOnBatchSession: false,
      appTemplate: {
        jupyter: template('jupyter', 'Jupyter Notebook', '&redirect=/tree'),
        ttyd: template('ttyd', 'Console', ''),
      },
    }),
  };
});
vi.mock('./ContainerLogModalLazy', () => ({ default: () => null }));
vi.mock('./TerminateSessionModal', () => ({ default: () => null }));

const Buttons = () => {
  useBAINotificationEffect();
  const data = useLazyLoadQuery<SessionActionButtonsAppLaunchTestQuery>(
    graphql`
      query SessionActionButtonsAppLaunchTestQuery @relay_test_operation {
        session(id: "session") {
          ...SessionActionButtonsFragment
        }
      }
    `,
    {},
  );
  return <SessionActionButtons sessionFrgmt={data.session ?? null} />;
};

const advance = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

const renderButtons = async (state = 'RUNNING') => {
  const environment = createMockEnvironment();
  const store = createStore();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({
        state,
        desiredState: 'RUNNING',
        sessionType: 'INTERACTIVE',
        apps: [
          { name: 'jupyter', protocol: 'HTTP' },
          { name: 'sshd', protocol: 'TCP' },
        ],
      }),
    }),
  );
  render(
    <Provider store={store}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Buttons />
        </Suspense>
      </RelayEnvironmentProvider>
    </Provider>,
  );
  await advance();

  /** Answers the pending operation, which must be `name`. */
  const answer = async (name: string, payload: object) => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(name);
    await act(async () => {
      environment.mock.resolve(operation, payload as never);
    });
    await advance();
    return operation.request.variables;
  };
  const answerStart = () =>
    answer('useBackendAIAppLauncherStartMutation', {
      data: { startSessionApp: { fieldId: 'request' } },
    });
  const answerRead = (request: object) =>
    answer('useBackendAIAppLauncherRequestQuery', {
      data: {
        sessionAppRequest: {
          errorMessage: null,
          ingress: null,
          ...request,
        },
      },
    });
  const button = (name: string) => screen.getByRole('button', { name });
  const description = () => store.get(notificationListState)[0]?.description;

  return { answer, answerStart, answerRead, button, description };
};

const ingress = (frontend: object) => ({
  id: 'ingress',
  frontends: [
    {
      state: 'APPLIED',
      url: 'https://app.example.com/',
      failureReason: null,
      ingressGatewayGroupPurpose: 'AUTHENTICATED',
      previousAddress: null,
      ...frontend,
    },
  ],
});

describe('SessionActionButtons app launch', () => {
  let open: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    actAs.target = null;
    open = vi.spyOn(globalThis, 'open').mockImplementation(() => null);
  });

  afterEach(() => {
    vi.useRealTimers();
    open.mockRestore();
  });

  it('opens Jupyter in a new tab once its address is open', async () => {
    const { answerStart, answerRead, button } = await renderButtons();
    fireEvent.click(button('session.SeeAppDialog'));
    await advance();
    expect(screen.queryByRole('button', { name: 'sshd' })).toBeNull();
    fireEvent.click(button('Jupyter Notebook'));
    await advance();

    expect((await answerStart()).input).toEqual({ name: 'jupyter' });
    await answerRead({ status: 'PENDING' });
    await advance(2000);
    await answerRead({
      status: 'SUCCEEDED',
      ingress: ingress({ state: 'PENDING', url: null }),
    });
    expect(open).not.toHaveBeenCalled();
    await advance(2000);
    await answerRead({ status: 'SUCCEEDED', ingress: ingress({}) });

    expect(open).toHaveBeenCalledWith(
      'https://app.example.com/tree',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('opens ttyd from the terminal button, disabled while it starts', async () => {
    const { answerStart, answerRead, button } = await renderButtons();
    fireEvent.click(button('session.ExecuteTerminalApp'));
    await advance();
    expect(button('session.ExecuteTerminalApp')).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    expect((await answerStart()).input).toEqual({ name: 'ttyd' });
    await answerRead({ status: 'SUCCEEDED', ingress: ingress({}) });

    expect(open).toHaveBeenCalledWith(
      'https://app.example.com/',
      '_blank',
      'noopener,noreferrer',
    );
    expect(button('session.ExecuteTerminalApp')).toBeEnabled();
  });

  it.each([
    [
      'the start failed',
      { status: 'FAILED', errorMessage: 'kernel is unreachable' },
      'kernel is unreachable',
    ],
    [
      'the address failed',
      {
        status: 'SUCCEEDED',
        ingress: ingress({
          state: 'FAILED',
          url: null,
          failureReason: 'no free port',
        }),
      },
      'no free port',
    ],
    [
      'there is no address',
      { status: 'SUCCEEDED' },
      'session.appLauncher.NoOpenableAddress',
    ],
  ])('shows why and opens no tab when %s', async (_name, request, reason) => {
    const { answerStart, answerRead, button, description } =
      await renderButtons();
    fireEvent.click(button('session.ExecuteTerminalApp'));
    await advance();
    await answerStart();
    await answerRead(request);

    expect(description()).toBe(reason);
    expect(open).not.toHaveBeenCalled();
  });

  it('shows the permission error of the start and opens no tab', async () => {
    const { answer, button, description } = await renderButtons();
    fireEvent.click(button('session.ExecuteTerminalApp'));
    await advance();
    await answer('useBackendAIAppLauncherStartMutation', {
      data: null,
      errors: [{ message: 'permission denied: ingress create' }],
    });

    expect(description()).toBe('permission denied: ingress create');
    expect(open).not.toHaveBeenCalled();
  });

  const replaced = (ingressGatewayGroupPurpose: string) => ({
    port: 443,
    ingressGatewayGroupPurpose,
  });

  it.each([
    ['its address has a sign-in', {}],
    [
      'the open address being replaced has a sign-in',
      {
        state: 'PENDING',
        ingressGatewayGroupPurpose: 'PUBLIC',
        previousAddress: replaced('AUTHENTICATED'),
      },
    ],
  ])(
    'opens no tab in an act-as tab and says why when %s',
    async (_name, frontend) => {
      actAs.target = { userId: 'user' };
      const { answerStart, answerRead, button, description } =
        await renderButtons();
      fireEvent.click(button('session.ExecuteTerminalApp'));
      await advance();
      await answerStart();
      await answerRead({ status: 'SUCCEEDED', ingress: ingress(frontend) });

      expect(description()).toBe('actAs.AppSignsInAsAdmin');
      expect(open).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['public', { ingressGatewayGroupPurpose: 'PUBLIC' }],
    [
      'still public while it is replaced',
      { state: 'PENDING', previousAddress: replaced('PUBLIC') },
    ],
  ])(
    'opens the app in an act-as tab when its address is %s',
    async (_name, frontend) => {
      actAs.target = { userId: 'user' };
      const { answerStart, answerRead, button } = await renderButtons();
      fireEvent.click(button('session.ExecuteTerminalApp'));
      await advance();
      await answerStart();
      await answerRead({ status: 'SUCCEEDED', ingress: ingress(frontend) });

      expect(open).toHaveBeenCalledWith(
        'https://app.example.com/',
        '_blank',
        'noopener,noreferrer',
      );
    },
  );

  it('disables the app buttons on a session that is not running', async () => {
    const { button } = await renderButtons('PENDING');

    ['session.SeeAppDialog', 'session.ExecuteTerminalApp'].forEach((name) =>
      expect(button(name)).toHaveAttribute('aria-disabled', 'true'),
    );
  });
});
