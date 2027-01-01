/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import EduAppLauncher from './EduAppLauncher';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
const actAs = vi.hoisted(() => ({ target: null as object | null }));
vi.mock('../../../helper/actAs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../helper/actAs')>()),
  getActAsTarget: () => actAs.target,
}));
vi.mock('../../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('../../../hooks/useRouteScope', () => ({
  useProjectPath: () => () => '/session',
}));
vi.mock('../../../hooks/useAppTemplate', () => ({
  useSuspendedAppTemplateConfig: () => ({ appTemplate: {} }),
}));
vi.mock('../../../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({
    upsertNotification: vi.fn(),
    clearNotification: vi.fn(),
  }),
}));
vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));

const template = {
  id: 'template-node',
  entityId: 'template-1',
  kernelGroups: [
    {
      id: 'template-group',
      role: 'main',
      replicaCount: 1,
      bootstrapScript: null,
      environ: [],
      shmem: null,
      vfolderMounts: [],
      resourceSlots: [
        { slotName: 'cpu', quantity: '1' },
        { slotName: 'mem', quantity: '2147483648' },
      ],
      image: { id: 'image-node', entityId: 'image-1' },
    },
  ],
};

const runningSession = {
  id: 'running-node',
  entityId: 'running-1',
  state: 'RUNNING',
  mainKernelGroup: { id: 'kernel-group', imageId: 'image-1' },
  apps: [{ name: 'jupyter' }],
};

type Answers = Record<string, (variables: any) => object>;

const setup = ({
  sessions = [] as object[],
  templates = [template] as object[],
  states = ['RUNNING'],
} = {}) => {
  const remainingStates = [...states];
  const answers: Answers = {
    EduAppLauncherMyTemplateQuery: () => ({
      data: { mySessionTemplates: { items: templates } },
    }),
    EduAppLauncherProjectTemplateQuery: () => ({
      data: null,
      errors: [
        {
          message: 'permission denied',
          extensions: { code: 'permission_access_forbidden' },
        },
      ],
    }),
    EduAppLauncherSessionsQuery: () => ({
      data: { mySessions: { items: sessions } },
    }),
    EduAppLauncherCreateMutation: () => ({
      data: { createSession: { id: 'new-node', entityId: 'new-1' } },
    }),
    EduAppLauncherStateQuery: () => ({
      data: {
        session: {
          id: 'session-node',
          state: remainingStates.shift() ?? 'RUNNING',
        },
      },
    }),
    EduAppLauncherReasonQuery: () => ({
      data: {
        scopedTransitionHistories: {
          items: [
            { id: 'history', message: 'image pull failed', errorCode: null },
          ],
        },
      },
    }),
    EduAppLauncherSessionQuery: ({ id }) => ({
      data: { session: { id: 'session-node', entityId: id, name: 'edu' } },
    }),
    useBackendAIAppLauncherStartMutation: () => ({
      data: { startSessionApp: { id: 'request-node', fieldId: 'request-1' } },
    }),
    useBackendAIAppLauncherRequestQuery: () => ({
      data: {
        sessionAppRequest: {
          id: 'request-node',
          status: 'SUCCEEDED',
          errorMessage: null,
          ingress: {
            id: 'ingress-node',
            frontends: [
              {
                id: 'frontend-node',
                state: 'APPLIED',
                url: 'https://app.test/',
                failureReason: null,
                ingressGatewayGroupPurpose: 'AUTHENTICATED',
                previousAddress: null,
              },
            ],
          },
        },
      },
    }),
  };
  const environment = createMockEnvironment();
  const sent: Array<{ name: string; variables: any }> = [];

  /** Answers every request until none is left, after `ms` of fake time. */
  const advance = async (ms = 0) => {
    await act(() => vi.advanceTimersByTimeAsync(ms));
    for (
      let [operation] = environment.mock.getAllOperations();
      operation;
      [operation] = environment.mock.getAllOperations()
    ) {
      const name = operation.request.node.params.name;
      const { variables } = operation.request;
      sent.push({ name, variables });
      const pending = operation;
      await act(async () => {
        environment.mock.resolve(pending, answers[name](variables) as never);
        await vi.advanceTimersByTimeAsync(0);
      });
    }
  };

  const open = async (extraParams: Record<string, string>) => {
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <EduAppLauncher extraParams={extraParams} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    await advance();
  };

  const variablesOf = (name: string) =>
    sent.filter((s) => s.name === name).map((s) => s.variables);

  return { open, advance, variablesOf };
};

describe('EduAppLauncher', () => {
  let openWindow: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    openWindow = vi.spyOn(window, 'open').mockReturnValue(null);
    actAs.target = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('creates a session from the template and opens the app once it runs', async () => {
    const { open, advance, variablesOf } = setup({
      states: ['PENDING', 'RUNNING'],
    });

    await open({ app: 'jupyter' });
    expect(openWindow).not.toHaveBeenCalled();
    await advance(2_000);

    const [{ input }] = variablesOf('EduAppLauncherCreateMutation');
    expect(input).toMatchObject({
      projectId: 'project-1',
      sessionTemplateId: 'template-1',
    });
    expect(input.resources).toBeUndefined();
    expect(openWindow).toHaveBeenCalledWith(
      'https://app.test/',
      '_blank',
      'noopener,noreferrer',
    );
    expect(screen.getByText('eduapi.LaunchCompleted')).toBeInTheDocument();
  });

  it('opens the app of a running session of the same image', async () => {
    const { open, variablesOf } = setup({ sessions: [runningSession] });

    await open({ app: 'jupyter' });

    expect(variablesOf('EduAppLauncherCreateMutation')).toHaveLength(0);
    expect(variablesOf('useBackendAIAppLauncherStartMutation')).toEqual([
      { sessionId: 'running-1', input: { name: 'jupyter' } },
    ]);
    expect(openWindow).toHaveBeenCalled();
  });

  it('opens no app with a sign-in in an act-as tab, and says why', async () => {
    actAs.target = { userId: 'user' };
    const { open } = setup({ sessions: [runningSession] });

    await open({ app: 'jupyter' });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'actAs.AppSignsInAsAdmin',
    );
    expect(openWindow).not.toHaveBeenCalled();
    expect(
      screen.queryByText('eduapi.OpenAppInNewWindow'),
    ).not.toBeInTheDocument();
  });

  it('says why and creates nothing without a template', async () => {
    const { open, variablesOf } = setup({ templates: [] });

    await open({ app: 'jupyter' });

    expect(variablesOf('EduAppLauncherProjectTemplateQuery')).toHaveLength(1);
    expect(variablesOf('EduAppLauncherCreateMutation')).toHaveLength(0);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'eduapi.NoSessionTemplate',
    );
  });

  it.each(['TERMINATING', 'TERMINATED'])(
    'shows why a session failed once it is %s',
    async (state) => {
      const { open, advance } = setup({ states: ['PREPARING', state] });

      await open({ session_id: 'session-1' });
      await advance(2_000);

      expect(screen.getByRole('alert')).toHaveTextContent(
        'eduapi.SessionStatusIsWithReload',
      );
      expect(screen.getByRole('alert')).toHaveTextContent('image pull failed');
      expect(openWindow).not.toHaveBeenCalled();
    },
  );

  it('creates without comparing sessions when the template image is purged', async () => {
    const [group] = template.kernelGroups;
    const { open, variablesOf } = setup({
      sessions: [runningSession],
      templates: [{ ...template, kernelGroups: [{ ...group, image: null }] }],
    });

    await open({ app: 'jupyter' });

    expect(variablesOf('EduAppLauncherCreateMutation')).toHaveLength(1);
  });

  it('changes the main group alone when the template has two groups', async () => {
    const [main] = template.kernelGroups;
    const sub = {
      ...main,
      id: 'sub-group',
      role: 'sub',
      replicaCount: 2,
      vfolderMounts: [
        {
          subpath: '.',
          mountDestination: '/data',
          mountPermission: null,
          vfolder: { id: 'folder-node', entityId: 'folder-1' },
        },
      ],
    };
    const { open, variablesOf } = setup({
      templates: [{ ...template, kernelGroups: [main, sub] }],
    });

    await open({ app: 'jupyter', cpu: '4' });

    const [{ input }] = variablesOf('EduAppLauncherCreateMutation');
    expect(input.resources).toBeUndefined();
    expect(input.kernelGroups).toMatchObject([
      {
        role: 'main',
        resources: [
          { slotName: 'mem', quantity: '2147483648' },
          { slotName: 'cpu', quantity: '4' },
        ],
      },
      {
        role: 'sub',
        replicaCount: 2,
        resources: main.resourceSlots,
        mounts: [{ vfolderId: 'folder-1', mountDestination: '/data' }],
      },
    ]);
  });

  it('says why when a group of a multi-group template lost its image', async () => {
    const [main] = template.kernelGroups;
    const sub = { ...main, id: 'sub-group', role: 'sub', image: null };
    const { open, variablesOf } = setup({
      templates: [{ ...template, kernelGroups: [main, sub] }],
    });

    await open({ app: 'jupyter', cpu: '4' });

    expect(variablesOf('EduAppLauncherCreateMutation')).toHaveLength(0);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'eduapi.TemplateImageOrFolderUnavailable',
    );
  });

  it("keeps the template's mem when the link gives cpu only", async () => {
    const { open, variablesOf } = setup();

    await open({ app: 'jupyter', cpu: '4' });

    const [{ input }] = variablesOf('EduAppLauncherCreateMutation');
    expect(input.resources).toEqual([
      { slotName: 'mem', quantity: '2147483648' },
      { slotName: 'cpu', quantity: '4' },
    ]);
  });
});
