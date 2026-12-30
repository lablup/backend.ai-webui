/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AdminIngressGatewayGroupDetailPage from './AdminIngressGatewayGroupDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const GROUP_ID = '00000000-0000-0000-0000-000000000001';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { domain?: string; name?: string }) => {
      const value = options?.domain ?? options?.name;
      return value === undefined ? key : `${key}:${value}`;
    },
    i18n: { language: 'en' },
  }),
}));

interface Server {
  domains: string[];
  projects: { id: string; domain: string }[];
  allowedDomains: string[];
  allowedProjects: string[];
  /** Ids whose link is refused. */
  refused?: string[];
  /** Ids that are not `READY`. */
  states?: Record<string, 'DELETED' | 'PURGING'>;
  names?: Record<string, string>;
}

type Variables = {
  limit?: number;
  offset?: number;
  ids?: string[];
  domainIds?: string[];
  input?: { domainId?: string; projectId?: string };
};

// The server gives 10 rows without a limit and refuses more than 100.
const page = <T,>(rows: T[], { limit = 10, offset = 0 }: Variables) => {
  if (limit > 100) throw new Error(`limit ${limit} is over 100`);
  return { totalCount: rows.length, items: rows.slice(offset, offset + limit) };
};

const renderPage = async (server: Server, search = '?tab=allow') => {
  const environment = createMockEnvironment();
  const sent: { name: string; variables: Variables }[] = [];
  const stateOf = (id: string) => server.states?.[id] ?? 'READY';
  const nameOf = (id: string) => server.names?.[id] ?? id;
  const domain = (id: string) => ({
    id: `domain:${id}`,
    entityId: id,
    name: nameOf(id),
    state: stateOf(id),
  });
  const project = (id: string) => ({
    id: `project:${id}`,
    entityId: id,
    name: nameOf(id),
    state: stateOf(id),
    domainId: server.projects.find((p) => p.id === id)!.domain,
    domain: domain(server.projects.find((p) => p.id === id)!.domain),
  });

  const respond = (operation: OperationDescriptor) => {
    const name = operation.request.node.params.name;
    const variables = operation.request.variables as Variables;
    sent.push({ name, variables });
    const { ids, domainIds, input } = variables;
    // The server gives only `READY` rows unless the filter names a state.
    const named = operation.request.node.params.text?.match(
      /state: \{in: \[([^\]]*)\]/,
    )?.[1];
    const isListed = (id: string) =>
      (named?.split(', ') ?? ['READY']).includes(stateOf(id));
    const resolvers: Parameters<typeof MockPayloadGenerator.generate>[1] = {
      IngressGatewayGroup: () => ({
        id: 'g1',
        entityId: GROUP_ID,
        name: 'lab-auth',
        purpose: 'AUTHENTICATED',
        network: 'EXTERNAL',
        wildcardDomain: null,
        httpsPorts: [],
        tcpPorts: [],
        allowedClientIps: [],
        isDefault: false,
      }),
      IngressGatewayPage: () => ({ totalCount: 0, items: [] }),
      IngressFrontendPage: () => ({ totalCount: 0, items: [] }),
      DomainIngressGatewayGroupPage: () =>
        page(
          server.allowedDomains
            .filter((id) => !domainIds || domainIds.includes(id))
            .map((domainId) => ({ domainId })),
          variables,
        ),
      ProjectIngressGatewayGroupPage: () =>
        page(
          server.allowedProjects.map((projectId) => ({ projectId })),
          variables,
        ),
      DomainPage: () =>
        page(
          server.domains
            .filter((id) => (!ids || ids.includes(id)) && isListed(id))
            .map(domain),
          ids ? variables : { limit: 100 },
        ),
      ProjectPage: () =>
        page(
          server.projects
            .filter((p) => (!ids || ids.includes(p.id)) && isListed(p.id))
            .map((p) => project(p.id)),
          variables,
        ),
    };

    const target = input?.domainId ?? input?.projectId;
    if (target) {
      const list = input?.domainId ? 'allowedDomains' : 'allowedProjects';
      const unlink = name.includes('Unlink');
      const message = server.refused?.includes(target)
        ? `${target} is refused`
        : unlink && !server[list].includes(target)
          ? 'the pair is not linked'
          : undefined;
      if (message) {
        environment.mock.reject(
          operation,
          Object.assign(new Error('relay'), {
            source: { errors: [{ message }] },
          }),
        );
        return;
      }
      server[list] = server[list].filter((id) => id !== target);
      if (!unlink) server[list].push(target);
    }
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, resolvers),
    );
  };

  /** Answers every request, but leaves the ones named `held` unanswered. */
  const settle = async (held?: string) => {
    await waitFor(() =>
      expect(environment.mock.getAllOperations().length).toBeGreaterThan(0),
    );
    for (;;) {
      const operation = environment.mock
        .getAllOperations()
        .find((op) => op.request.node.params.name !== held);
      if (!operation) return;
      await act(async () => respond(operation));
    }
  };

  window.history.replaceState(null, '', `/${GROUP_ID}${search}`);
  const router = createBrowserRouter([
    {
      path: ':ingressGatewayGroupId',
      element: <AdminIngressGatewayGroupDetailPage />,
    },
  ]);
  const view = render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <BAIApp>
          <Suspense fallback={null}>
            <RouterProvider router={router} useTransitions={false} />
          </Suspense>
        </BAIApp>
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  return { settle, sent, view };
};

const button = (name: string) =>
  screen.getByRole('button', {
    name: new RegExp(`ingressGatewayGroup.${name}`),
  });

const row = async (name: string) =>
  (await screen.findByRole('cell', { name })).closest('tr')!;

const choose = async (
  user: ReturnType<typeof userEvent.setup>,
  settle: () => Promise<void>,
  target: 'Domain' | 'Project',
  options: string[],
) => {
  await user.click(button(`Add${target}`));
  const dialog = within(await screen.findByRole('dialog'));
  if (target === 'Domain') await settle();
  await user.click(
    target === 'Project'
      ? dialog.getByRole('combobox')
      : dialog.getByRole('button', { name: /credential.Domain/ }),
  );
  if (target === 'Project') await settle();
  for (const name of options) {
    await user.click(await screen.findByRole('option', { name }));
  }
  await user.keyboard('{Escape}');
  await user.click(dialog.getByRole('button', { name: 'button.Add' }));
};

const lab = (): Server => ({
  domains: ['default', 'research'],
  projects: [
    { id: 'core-team', domain: 'default' },
    { id: 'vision-lab', domain: 'research' },
  ],
  allowedDomains: ['default'],
  allowedProjects: [],
});

describe('AdminIngressGatewayGroupDetailPage access', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('shows a linked project of an allowed domain as usable', async () => {
    const user = userEvent.setup();
    const page = await renderPage(lab(), '?tab=allow&target=project');
    await page.settle();

    await choose(user, page.settle, 'Project', ['core-team']);
    await page.settle();

    expect(await row('core-team')).toHaveTextContent(
      'ingressGatewayGroup.Usable',
    );
    expect(button('Allowed')).toHaveTextContent('2');
  });

  it('tells why a project is not usable until its domain is linked', async () => {
    const user = userEvent.setup();
    const page = await renderPage(
      { ...lab(), allowedProjects: ['vision-lab'] },
      '?tab=allow&target=project',
    );
    await page.settle();

    const before = await row('vision-lab');
    expect(before).toHaveTextContent('research');
    expect(before).toHaveTextContent('ingressGatewayGroup.Unusable');
    expect(before).toHaveTextContent(
      'ingressGatewayGroup.DomainNotAllowed:research',
    );

    await user.click(screen.getByRole('radio', { name: 'credential.Domain' }));
    await page.settle();
    await choose(user, page.settle, 'Domain', ['research']);
    await page.settle();
    expect(await row('research')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'general.Project' }));
    await page.settle();

    await waitFor(async () =>
      expect(await row('vision-lab')).toHaveTextContent(
        'ingressGatewayGroup.Usable',
      ),
    );
  });

  it('asks about the domains of the page, not the first allowed ones', async () => {
    const many = Array.from({ length: 15 }, (_, n) => `domain-${n}`);
    const page = await renderPage(
      {
        domains: many,
        projects: [{ id: 'late', domain: 'domain-14' }],
        allowedDomains: many,
        allowedProjects: ['late'],
      },
      '?tab=allow&target=project',
    );
    await page.settle();

    expect(await row('late')).toHaveTextContent('ingressGatewayGroup.Usable');
    expect(
      page.sent.find(
        (op) => op.name === 'IngressGatewayGroupProjectListAllowedDomainQuery',
      )?.variables.domainIds,
    ).toEqual(['domain-14']);
    expect(button('Allowed')).toHaveTextContent('16');
  });

  it('does not show a project as unusable while its domain is read', async () => {
    const page = await renderPage(
      { ...lab(), allowedProjects: ['core-team'] },
      '?tab=allow&target=project',
    );
    await page.settle('IngressGatewayGroupProjectListAllowedDomainQuery');

    expect(
      screen.queryByText('ingressGatewayGroup.Unusable'),
    ).not.toBeInTheDocument();
    await page.settle();
    expect(await row('core-team')).toHaveTextContent(
      'ingressGatewayGroup.Usable',
    );
  });

  it('shows the ids of what it cannot name', async () => {
    const page = await renderPage(
      { ...lab(), projects: [], allowedProjects: ['gone'] },
      '?tab=allow&target=project',
    );
    await page.settle();

    const gone = await row('gone');
    expect(gone).not.toHaveTextContent('ingressGatewayGroup.Unusable');
  });

  it.each([
    ['domain', 'default', 'ingressGatewayGroup.UnlinkDomainDescription'],
    ['project', 'core-team', 'ingressGatewayGroup.UnlinkDescription'],
  ])(
    'removes a %s after telling that addresses are kept',
    async (target, name, warning) => {
      const user = userEvent.setup();
      const page = await renderPage(
        { ...lab(), allowedProjects: ['core-team'] },
        `?tab=allow&target=${target}`,
      );
      await page.settle();
      expect(button('Allowed')).toHaveTextContent('2');

      await user.click(
        within(await row(name)).getByRole('button', {
          name: 'ingressGatewayGroup.Unlink',
        }),
      );
      expect(await screen.findByText(new RegExp(warning))).toBeInTheDocument();
      expect(
        screen.getByText(/ingressGatewayGroup.UnlinkDescription/),
      ).toBeInTheDocument();
      await user.click(
        screen
          .getAllByRole('button', { name: 'ingressGatewayGroup.Unlink' })
          .at(-1)!,
      );
      await page.settle();

      await waitFor(() =>
        expect(screen.queryByRole('cell', { name })).not.toBeInTheDocument(),
      );
      expect(button('Allowed')).toHaveTextContent('1');
    },
  );

  it('reads the list again when the pair is already removed', async () => {
    const user = userEvent.setup();
    const server = lab();
    const page = await renderPage(server);
    await page.settle();
    await user.click(
      within(await row('default')).getByRole('button', {
        name: 'ingressGatewayGroup.Unlink',
      }),
    );
    server.allowedDomains = [];
    await user.click(
      screen
        .getAllByRole('button', { name: 'ingressGatewayGroup.Unlink' })
        .at(-1)!,
    );
    await page.settle();

    expect(
      await screen.findByText('the pair is not linked'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByRole('cell', { name: 'default' }),
      ).not.toBeInTheDocument(),
    );
  });

  it('keeps the added ones and lists the refused ones', async () => {
    const user = userEvent.setup();
    const page = await renderPage({
      ...lab(),
      allowedDomains: [],
      refused: ['research'],
    });
    await page.settle();

    await choose(user, page.settle, 'Domain', ['default', 'research']);
    await page.settle();

    expect(await screen.findByText('research is refused')).toBeInTheDocument();
    expect(button('Allowed')).toHaveTextContent('1');
    expect(screen.getByRole('cell', { name: 'default' })).toBeInTheDocument();
  });

  it.each([
    ['domain', 'allowedDomains'],
    ['project', 'allowedProjects'],
  ] as const)(
    'goes back a page when the last %s of the last page is removed',
    async (target, list) => {
      const user = userEvent.setup();
      const ids = Array.from({ length: 11 }, (_, n) => `item-${n}`);
      const page = await renderPage(
        {
          domains: ids,
          projects: ids.map((id) => ({ id, domain: 'item-0' })),
          allowedDomains: [],
          allowedProjects: [],
          [list]: ids,
        },
        `?tab=allow&target=${target}&current=2`,
      );
      await page.settle();

      await user.click(
        within(await row('item-10')).getByRole('button', {
          name: 'ingressGatewayGroup.Unlink',
        }),
      );
      await user.click(
        screen
          .getAllByRole('button', { name: 'ingressGatewayGroup.Unlink' })
          .at(-1)!,
      );
      await page.settle();

      expect(
        await screen.findByRole('cell', { name: 'item-9' }),
      ).toBeInTheDocument();
      expect(window.location.search).not.toContain('current=2');
    },
  );

  it('names a deleted domain', async () => {
    const page = await renderPage({
      ...lab(),
      states: { default: 'DELETED' },
      names: { default: 'Retired domain' },
    });
    await page.settle();

    expect(await row('Retired domain')).toBeInTheDocument();
  });

  it.each(['DELETED', 'PURGING'] as const)(
    'names a %s project and does not show it as usable',
    async (state) => {
      const page = await renderPage(
        {
          ...lab(),
          allowedProjects: ['core-team', 'vision-lab'],
          states: { 'core-team': state, 'vision-lab': state },
          names: { 'core-team': 'Old core', 'vision-lab': 'Old vision' },
        },
        '?tab=allow&target=project',
      );
      await page.settle();

      const core = await row('Old core');
      expect(core).not.toHaveTextContent('ingressGatewayGroup.Usable');
      expect(within(core).getByRole('cell', { name: '-' })).toBeInTheDocument();
      // Not allowed stays true of a deleted project.
      expect(await row('Old vision')).toHaveTextContent(
        'ingressGatewayGroup.Unusable',
      );
    },
  );

  it('names a refused domain that was deleted meanwhile', async () => {
    const user = userEvent.setup();
    const server: Server = {
      ...lab(),
      allowedDomains: [],
      refused: ['research'],
      names: { research: 'Research lab' },
    };
    const page = await renderPage(server);
    await page.settle();
    await user.click(button('AddDomain'));
    const dialog = within(await screen.findByRole('dialog'));
    await page.settle();
    await user.click(dialog.getByRole('button', { name: /credential.Domain/ }));
    await user.click(
      await screen.findByRole('option', { name: 'Research lab' }),
    );
    await user.keyboard('{Escape}');
    server.states = { research: 'DELETED' };
    await user.click(dialog.getByRole('button', { name: 'button.Add' }));
    await page.settle();

    expect(
      await screen.findByRole('cell', { name: 'Research lab' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['Domain', 'domain', 'default', 'research'],
    ['Project', 'project', 'core-team', 'vision-lab'],
  ] as const)(
    'keeps the %s table while the names of a changed page are read',
    async (kind, target, shown, added) => {
      const user = userEvent.setup();
      const page = await renderPage(
        { ...lab(), allowedProjects: ['core-team'] },
        `?tab=allow&target=${target}`,
      );
      await page.settle();
      const held = `IngressGatewayGroup${kind}ListNameQuery`;

      await choose(user, page.settle, kind, [added]);
      await page.settle(held);

      expect(screen.getByRole('cell', { name: shown })).toBeInTheDocument();
      expect(
        screen.queryByText('ingressGatewayGroup.Unusable'),
      ).not.toBeInTheDocument();
      await page.settle();
      expect(await row(added)).toBeInTheDocument();
    },
  );

  it('keeps the table while the domains of a changed page are read', async () => {
    const user = userEvent.setup();
    const page = await renderPage(
      { ...lab(), allowedProjects: ['core-team'] },
      '?tab=allow&target=project',
    );
    await page.settle();

    await choose(user, page.settle, 'Project', ['vision-lab']);
    await page.settle('IngressGatewayGroupProjectListAllowedDomainQuery');

    expect(screen.getByRole('cell', { name: 'core-team' })).toBeInTheDocument();
    expect(
      screen.queryByText('ingressGatewayGroup.Unusable'),
    ).not.toBeInTheDocument();
    await page.settle();
    await waitFor(async () =>
      expect(await row('vision-lab')).toHaveTextContent(
        'ingressGatewayGroup.Unusable',
      ),
    );
  });

  it('keeps the tab, the switch and each page in the URL', async () => {
    const user = userEvent.setup();
    const allowed = Array.from({ length: 11 }, (_, n) => `domain-${n}`);
    const server = { ...lab(), domains: allowed, allowedDomains: allowed };
    const page = await renderPage(server, '?tab=allow&current=2');
    await page.settle();
    const offsets = (name: string) =>
      page.sent
        .filter((op) => op.name === name)
        .map((op) => op.variables.offset);
    expect(offsets('IngressGatewayGroupDomainListQuery')).toEqual([10]);

    await user.click(button('Addresses'));
    await page.settle();
    expect(offsets('IngressGatewayGroupAddressListQuery')).toEqual([0]);
    await user.click(button('Allowed'));
    await waitFor(() =>
      expect(window.location.search).toBe('?tab=allow&current=2'),
    );

    await user.click(screen.getByRole('radio', { name: 'general.Project' }));
    await waitFor(() =>
      expect(window.location.search).toBe('?tab=allow&target=project'),
    );
    await page.settle();
    expect(offsets('IngressGatewayGroupProjectListQuery')).toEqual([0]);

    page.view.unmount();
    const reloaded = await renderPage(server, window.location.search);
    await reloaded.settle();
    expect(
      screen.getByRole('radio', { name: 'general.Project' }),
    ).toBeChecked();
  });
});
