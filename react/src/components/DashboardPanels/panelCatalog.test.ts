/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { addPanel, catalogFor, sanitizeBoard, seedBoard } from './boardModel';
import { PANEL_CATALOG } from './panelCatalog';
import { resourceKeys } from './resourceRegistry';
import type {
  PanelCatalogConfig,
  PanelCatalogContext,
  PanelPage,
} from './types';

const keysFor = (context: PanelCatalogContext) =>
  catalogFor(PANEL_CATALOG, context).map((entry) => entry.definition.key);

describe('PANEL_CATALOG', () => {
  it.each<['admin' | 'user', PanelPage]>([
    ['admin', 'project'],
    ['admin', 'projectAdmin'],
    ['user', 'project'],
    ['user', 'projectAdmin'],
  ])('offers a %s no superadmin-only card on the %s page', (role, page) => {
    catalogFor(PANEL_CATALOG, { page, role, config: {} }).forEach(
      ({ definition }) =>
        expect(definition.requires?.role).not.toBe('superadmin'),
    );
  });

  it.each<PanelPage>(['project', 'projectAdmin'])(
    'offers a superadmin on the %s page only the cards placed on it',
    (page) => {
      catalogFor(PANEL_CATALOG, {
        page,
        role: 'superadmin',
        config: {},
      }).forEach(({ definition }) => expect(definition.page).toContain(page));
    },
  );

  it('has unique keys', () => {
    const keys = PANEL_CATALOG.map((definition) => definition.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('gives every dedicated card a component and every preset a source', () => {
    PANEL_CATALOG.forEach((definition) => {
      if (definition.kind === 'custom') {
        expect(definition.Component).toBeDefined();
      } else {
        expect(definition.source).toBeDefined();
      }
    });
  });

  it('keeps every default size at or above its minimum', () => {
    PANEL_CATALOG.forEach(({ defaultSize, defaultSizeByPage, minSize }) => {
      [defaultSize, ...Object.values(defaultSizeByPage ?? {})].forEach(
        (size) => {
          expect(size.columnSpan).toBeGreaterThanOrEqual(minSize.columnSpan);
          expect(size.rowSpan).toBeGreaterThanOrEqual(minSize.rowSpan);
        },
      );
    });
  });

  it('offers one preset per data source', () => {
    const presets = PANEL_CATALOG.filter(
      (definition) => definition.kind === 'preset',
    );
    expect(presets.map((definition) => definition.source)).toEqual(
      resourceKeys,
    );
  });

  it.each<[PanelPage, Array<string>]>([
    [
      'project',
      [
        'mySession',
        'myTotalResource',
        'myResource',
        'start.recentHistory',
        'start.session',
        'start.batchSession',
        'start.folder',
        'start.deployment',
        'start.url',
        'myRecentSessions',
        'quotaPerStorageVolume',
        'myDeployments',
        'sessionsCreated',
        'totalResourceWithinResourceGroup',
        'memberAgentStats',
        'myActivity',
      ],
    ],
    [
      'projectAdmin',
      [
        'projectSessionStatus',
        'projectResourceAllocation',
        'projectUsageTrend',
        'pendingSessions',
        'resourceGroupCapacity',
        'longRunningSessions',
        'projectDeployments',
        'sessionsCreated',
        'sessionsByStatus',
        'projectUsers',
        'projectFolders',
        'projectAuditLog',
      ],
    ],
    [
      'admin',
      [
        'projectSessionStatus',
        'agentStats',
        'pendingSessions',
        'sessionLaunches',
        'activeAgents',
        'totalResourceWithinResourceGroup',
        'sessionsCreated',
        'foldersByUsageMode',
        'projectDeployments',
        'topFailureCauses',
        'failuresByEntityType',
        'projectAuditLog',
        'nodeGpuUtilization',
      ],
    ],
  ])('seeds the %s board with its default cards', (page, keys) => {
    expect(
      seedBoard(PANEL_CATALOG, page).panels.map((panel) => panel.id),
    ).toEqual(keys);
  });

  it('sizes a card per page where the page overrides it', () => {
    const sizeOn = (page: PanelPage) =>
      seedBoard(PANEL_CATALOG, page).panels.find(
        (panel) => panel.id === 'totalResourceWithinResourceGroup',
      );
    expect(sizeOn('project')).toMatchObject({ columnSpan: 3, rowSpan: 2 });
    expect(sizeOn('admin')).toMatchObject({ columnSpan: 2, rowSpan: 4 });
  });

  it('gives a card added from the sider the size and range a new board would', () => {
    const definition = PANEL_CATALOG.find(
      (entry) => entry.key === 'sessionsCreated',
    )!;
    const added = addPanel(
      { panels: [], knownKeys: [] },
      definition,
      {},
      'project',
    ).panels[0];
    expect(added).toMatchObject({
      columnSpan: 2,
      rowSpan: 3,
      settings: { range: 'now-7d' },
    });
  });

  it('seeds the session trend card with the last seven days', () => {
    expect(
      seedBoard(PANEL_CATALOG, 'project').panels.find(
        (panel) => panel.id === 'sessionsCreated',
      )?.settings,
    ).toEqual({ range: 'now-7d' });
  });
});

describe('member Agent Statistics', () => {
  const hidden = PANEL_CATALOG.find(
    (definition) => definition.key === 'memberAgentStats',
  )?.requires?.hidden;
  it('is dropped under hideAgents for everyone but superadmins', () => {
    const on = { hideAgents: true } as Parameters<
      NonNullable<typeof hidden>
    >[0];
    const off = { hideAgents: false } as Parameters<
      NonNullable<typeof hidden>
    >[0];
    expect(hidden?.(on, 'user')).toBe(true);
    expect(hidden?.(on, 'admin')).toBe(true);
    expect(hidden?.(on, 'superadmin')).toBe(false);
    expect(hidden?.(off, 'user')).toBe(false);
  });
});

describe('stored boards on the real catalog', () => {
  it('drops removed cards (Fair Share, Top Projects by Usage) and keeps the rest', () => {
    const board = sanitizeBoard(
      {
        panels: [
          { id: 'fairShare', key: 'fairShare', columnSpan: 4, rowSpan: 3 },
          {
            id: 'topProjectsUsage',
            key: 'topProjectsUsage',
            columnSpan: 4,
            rowSpan: 3,
          },
          {
            id: 'activeAgents',
            key: 'activeAgents',
            columnSpan: 2,
            rowSpan: 2,
          },
        ],
        knownKeys: ['fairShare', 'activeAgents'],
      },
      PANEL_CATALOG,
      'admin',
    );
    expect(board?.panels.map((panel) => panel.id)).toEqual(['activeAgents']);
  });
});

describe('catalogFor on the real catalog', () => {
  it('hides superadmin-only cards and the vfolder preset from a regular user', () => {
    const keys = keysFor({ page: 'project', role: 'user', config: {} });
    expect(keys).not.toContain('agentStats');
    expect(keys).not.toContain('activeAgents');
    expect(keys).not.toContain('resource.vfolder');
    expect(keys).toEqual(
      expect.arrayContaining(['mySession', 'resource.session']),
    );
  });

  it('keeps Resource Presets in the member catalog though a new board leaves it out', () => {
    expect(keysFor({ page: 'project', role: 'user', config: {} })).toContain(
      'resourcePresets',
    );
  });

  it('shows them to a superadmin on the superadmin page', () => {
    expect(keysFor({ page: 'admin', role: 'superadmin', config: {} })).toEqual(
      expect.arrayContaining([
        'agentStats',
        'activeAgents',
        'nodeGpuUtilization',
        'resource.vfolder',
      ]),
    );
  });

  describe('node GPU utilization card', () => {
    const NODE_GPU = 'nodeGpuUtilization';
    const PAGES = ['project', 'projectAdmin', 'admin'] as const;

    it.each(['user', 'admin', 'monitor'] as const)(
      'is never offered to a %s, whom the manager refuses the preset result',
      (role) => {
        PAGES.forEach((page) =>
          expect(keysFor({ page, role, config: {} })).not.toContain(NODE_GPU),
        );
      },
    );

    it.each<[string, PanelCatalogConfig]>([
      ['none', {}],
      ['hideAgents', { hideAgents: true }],
      ['agent-summary in blockList', { blockList: ['agent-summary'] }],
      ['agent-summary in inactiveList', { inactiveList: ['agent-summary'] }],
    ])(
      'is offered to a superadmin on every page under %s',
      (_label, config) => {
        PAGES.forEach((page) =>
          expect(keysFor({ page, role: 'superadmin', config })).toContain(
            NODE_GPU,
          ),
        );
      },
    );

    it('follows Agent Stats in the superadmin sider', () => {
      const keys = keysFor({ page: 'admin', role: 'superadmin', config: {} });
      expect(keys[keys.indexOf('agentStats') + 1]).toBe(NODE_GPU);
    });
  });

  it('places the resource group capacity card on the project admin board', () => {
    expect(
      keysFor({ page: 'projectAdmin', role: 'user', config: {} }),
    ).toContain('resourceGroupCapacity');
    expect(
      seedBoard(PANEL_CATALOG, 'projectAdmin').panels.map((panel) => panel.id),
    ).toContain('resourceGroupCapacity');
  });

  it('offers the project usage trend on the project admin page only', () => {
    const offeredOn = (page: PanelPage) =>
      keysFor({ page, role: 'superadmin', config: {} }).includes(
        'projectUsageTrend',
      );
    expect(offeredOn('projectAdmin')).toBe(true);
    expect(offeredOn('project')).toBe(false);
    expect(offeredOn('admin')).toBe(false);
    for (const page of ['project', 'admin'] as const) {
      const board = seedBoard(PANEL_CATALOG, page);
      expect(board.knownKeys).not.toContain('projectUsageTrend');
      expect(board.panels.map((panel) => panel.id)).not.toContain(
        'projectUsageTrend',
      );
    }
  });

  it('offers the catalog-only superadmin cards without placing them', () => {
    const board = seedBoard(PANEL_CATALOG, 'admin');
    const catalogOnly = [
      'longRunningSessions',
      'projectResourceAllocation',
      'projectAllocations',
      'projectFolders',
      'projectUsers',
      'resourceGroupCapacity',
      'sessionsByStatus',
      'recentlyCreatedSession',
      'resourcePolicies',
      'failedLogins',
      'containerRegistries',
    ];
    expect(board.knownKeys).toEqual(expect.arrayContaining(catalogOnly));
    const placed = board.panels.map((panel) => panel.id);
    for (const key of catalogOnly) expect(placed).not.toContain(key);
  });

  it('places the node GPU utilization card on a new superadmin board only', () => {
    const placed = (page: PanelPage) =>
      seedBoard(PANEL_CATALOG, page).panels.map((panel) => panel.id);
    expect(placed('admin')).toContain('nodeGpuUtilization');
    expect(placed('project')).not.toContain('nodeGpuUtilization');
    expect(placed('projectAdmin')).not.toContain('nodeGpuUtilization');
  });

  it('places the shared admin cards on the project admin board but keeps their catalog-only ones off the superadmin board', () => {
    const projectAdmin = seedBoard(PANEL_CATALOG, 'projectAdmin').panels.map(
      (panel) => panel.id,
    );
    expect(projectAdmin).toEqual(
      expect.arrayContaining(['projectUsers', 'projectFolders']),
    );
  });

  it('keeps cluster and project-wide cards off the member dashboard, even for a superadmin', () => {
    const keys = keysFor({ page: 'project', role: 'superadmin', config: {} });
    expect(keys).not.toContain('agentStats');
    expect(keys).not.toContain('activeAgents');
    expect(keys).not.toContain('projectSessionStatus');
  });

  it('drops a Start item whose menu is blocked and locks the deployment one without model folders', () => {
    const entries = catalogFor(PANEL_CATALOG, {
      page: 'project',
      role: 'user',
      config: { blockList: ['import'], inactiveList: ['session'] },
    });
    const keys = entries.map(({ definition }) => definition.key);
    expect(keys).not.toContain('start.url');
    expect(keys).not.toContain('start.session');
    expect(keys).not.toContain('start.batchSession');
    expect(keys).toContain('start.folder');
    expect(
      entries.find(({ definition }) => definition.key === 'start.deployment')
        ?.locked,
    ).toBe(true);
  });

  it('drops every Start item when the retired Start page is blocked', () => {
    const keys = keysFor({
      page: 'project',
      role: 'user',
      config: { blockList: ['start'], enableModelFolders: true },
    });
    expect(keys.filter((key) => key.startsWith('start.'))).toEqual([]);
    expect(keys).toContain('mySession');
  });

  it('hides the resource group total from a regular user and locks it for an admin when agents are hidden', () => {
    const entry = (role: 'user' | 'admin' | 'superadmin') =>
      catalogFor(PANEL_CATALOG, {
        page: 'project',
        role,
        config: { hideAgents: true },
      }).find(
        ({ definition }) =>
          definition.key === 'totalResourceWithinResourceGroup',
      );
    expect(entry('user')).toBeUndefined();
    expect(entry('admin')?.locked).toBe(true);
    expect(entry('superadmin')?.locked).toBe(false);
  });

  it('gives a settings control only to cards that read a resource group or a range', () => {
    const settingsOf = (key: string) =>
      PANEL_CATALOG.find((definition) => definition.key === key)?.settings;
    expect(settingsOf('myResource')).toEqual(['resourceGroup']);
    expect(settingsOf('resourcePresets')).toEqual(['resourceGroup']);
    expect(settingsOf('totalResourceWithinResourceGroup')).toEqual([
      'resourceGroup',
    ]);
    expect(settingsOf('myActivity')).toEqual(['range']);
    expect(settingsOf('resource.session')).toEqual(['resourceGroup']);
    expect(settingsOf('resource.deployment')).toEqual(['resourceGroup']);
    expect(settingsOf('resource.vfolder')).toBeUndefined();
    expect(settingsOf('mySession')).toBeUndefined();
  });
});
