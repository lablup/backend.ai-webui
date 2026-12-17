/**
 to-astryx TICKET 28 — `BAIGraphQLPropertyFilter` is now an Astryx
 `PowerSearch`, so the antd-era DOM tests (tag close buttons, commit-on-select)
 no longer describe anything real. What still has to hold is the GraphQL filter
 OBJECT contract — that object is both the Relay variable and the page's URL
 state — so these tests target the serializer / reverse-parser pair directly:

     URL / Relay filter object  ->  PowerSearch tokens  ->  the same object

 The `describe('URL filter round-trip …')` block walks a representative filter
 object for every page that mounts this component (the ticket-28 consumer
 census) and asserts structural equality.
*/
import BAIGraphQLPropertyFilter, {
  buildNestedFilter,
  graphQLFilterToPowerSearchFilters,
  powerSearchFiltersToGraphQLFilter,
  toV2GraphQLFilter,
  type FilterProperty,
  type GraphQLFilter,
} from './BAIGraphQLPropertyFilter';
import { render, screen } from '@testing-library/react';

describe('buildNestedFilter', () => {
  it('builds a single-level filter', () => {
    expect(buildNestedFilter('name', { eq: 'test' })).toEqual({
      name: { eq: 'test' },
    });
  });

  it('builds a nested filter from a dot-notation path', () => {
    expect(buildNestedFilter('project.name', { eq: 'test' })).toEqual({
      project: { name: { eq: 'test' } },
    });
  });

  it('builds a filter nested more than two levels deep', () => {
    expect(buildNestedFilter('a.b.c', { eq: 'test' })).toEqual({
      a: { b: { c: { eq: 'test' } } },
    });
  });

  it.each(['__proto__', 'constructor', 'prototype'])(
    'rejects prototype-polluting key "%s" (returns empty filter)',
    (key) => {
      expect(buildNestedFilter(`${key}.polluted`, { eq: 'x' })).toEqual({});
      // A reserved key in any position, not only the first one.
      expect(buildNestedFilter(`project.${key}`, { eq: 'x' })).toEqual({});
      expect(buildNestedFilter(`project.${key}.polluted`, { eq: 'x' })).toEqual(
        {},
      );
      // Object.prototype must remain untouched.
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    },
  );

  it.each(['a..b', '.a', 'a.', '.', ''])(
    'rejects empty path segment in "%s" (returns empty filter)',
    (path) => {
      expect(buildNestedFilter(path, { eq: 'x' })).toEqual({});
    },
  );
});

/** The full object -> tokens -> object cycle a shared link goes through. */
const roundTrip = (
  filterProperties: Array<FilterProperty>,
  value: GraphQLFilter | undefined,
  combinationMode: 'AND' | 'OR' = 'AND',
) =>
  powerSearchFiltersToGraphQLFilter(
    graphQLFilterToPowerSearchFilters(value, filterProperties),
    filterProperties,
    combinationMode,
  );

// One property set per page that mounts `BAIGraphQLPropertyFilter`,
// transcribed from the call site, paired with a filter object that page can
// produce.
const PAGE_FIXTURES: Array<{
  page: string;
  filterProperties: Array<FilterProperty>;
  filters: Array<GraphQLFilter>;
}> = [
  {
    page: 'ScopedAuditLog',
    filterProperties: [
      {
        key: 'entityId',
        propertyLabel: 'Entity ID',
        type: 'string',
        fixedOperator: 'contains',
      },
      {
        key: 'createdAt',
        propertyLabel: 'Created at',
        type: 'datetime',
        defaultOperator: 'after',
      },
    ],
    filters: [
      { entityId: { contains: 'session-1' } },
      { createdAt: { after: '2026-01-02T03:04:05.000Z' } },
      {
        AND: [
          { entityId: { contains: 'vfolder' } },
          { createdAt: { before: '2026-02-01T00:00:00.000Z' } },
        ],
      },
    ],
  },
  {
    page: 'AdminUserManagement / ProjectAdminUsersPage',
    filterProperties: [
      {
        key: 'email',
        propertyLabel: 'Email',
        type: 'string',
        fixedOperator: 'contains',
      },
      { key: 'isActive', propertyLabel: 'Active', type: 'boolean' },
      {
        key: 'role',
        propertyLabel: 'Role',
        type: 'enum',
        strictSelection: true,
        options: [
          { label: 'ADMIN', value: 'ADMIN' },
          { label: 'USER', value: 'USER' },
        ],
      },
    ],
    filters: [
      { email: { contains: 'lablup' } },
      { isActive: true },
      { role: { equals: 'ADMIN' } },
      { role: { in: ['ADMIN', 'USER'] } },
      { AND: [{ email: { contains: 'a' } }, { isActive: false }] },
    ],
  },
  {
    page: 'DeploymentListPage / ProjectAdminDeploymentsPage / AdminDeployment',
    filterProperties: [
      {
        key: 'metadata.name',
        propertyLabel: 'Name',
        type: 'string',
        fixedOperator: 'contains',
      },
      { key: 'isPublic', propertyLabel: 'Public', type: 'boolean' },
      {
        key: 'createdAt',
        propertyLabel: 'Created at',
        type: 'datetime',
        defaultOperator: 'after',
      },
    ],
    filters: [
      { metadata: { name: { contains: 'llm' } } },
      { isPublic: true },
      {
        AND: [
          { metadata: { name: { contains: 'chat' } } },
          { createdAt: { after: '2026-03-04T05:06:07.000Z' } },
        ],
      },
    ],
  },
  {
    page: 'RBACManagementPage / RoleAssignmentTab / ScopedRolePermissionCard',
    filterProperties: [
      {
        key: 'name',
        propertyLabel: 'Role name',
        type: 'string',
        fixedOperator: 'contains',
      },
      {
        key: 'userId',
        propertyLabel: 'User',
        type: 'uuid',
        fixedOperator: 'equals',
        renderInput: () => null,
      },
    ],
    filters: [
      { name: { contains: 'admin' } },
      { userId: { equals: '11111111-2222-3333-4444-555555555555' } },
      {
        AND: [
          { name: { contains: 'ops' } },
          { userId: { equals: '99999999-8888-7777-6666-555555555555' } },
        ],
      },
    ],
  },
  {
    page: 'UserResourcePolicyV2 / MyKeypairManagementModal',
    filterProperties: [
      {
        key: 'name',
        propertyLabel: 'Name',
        type: 'string',
        fixedOperator: 'contains',
      },
      { key: 'maxVfolderCount', propertyLabel: 'Max folders', type: 'number' },
    ],
    filters: [
      { name: { contains: 'default' } },
      { maxVfolderCount: { greaterThanOrEqual: 10 } },
      {
        AND: [
          { name: { contains: 'gpu' } },
          { maxVfolderCount: { lessThan: 100 } },
        ],
      },
    ],
  },
  {
    page: 'KeypairResourcePolicyV2',
    filterProperties: [
      {
        key: 'name',
        propertyLabel: 'Name',
        type: 'string',
        fixedOperator: 'contains',
      },
      {
        key: 'createdAt',
        propertyLabel: 'Created at',
        type: 'datetime',
        defaultOperator: 'after',
      },
      {
        key: 'maxConcurrentSessions',
        propertyLabel: 'Concurrent sessions',
        type: 'number',
      },
    ],
    filters: [
      { name: { contains: 'default' } },
      { createdAt: { after: '2026-01-02T03:04:05.000Z' } },
      { maxConcurrentSessions: { greaterThanOrEqual: 5 } },
      {
        AND: [
          { name: { contains: 'gpu' } },
          { maxConcurrentSessions: { lessThan: 10 } },
        ],
      },
    ],
  },
  {
    page: 'ProjectResourcePolicyV2',
    filterProperties: [
      {
        key: 'name',
        propertyLabel: 'Name',
        type: 'string',
        fixedOperator: 'contains',
      },
      { key: 'maxVfolderCount', propertyLabel: 'Max folders', type: 'number' },
      { key: 'maxNetworkCount', propertyLabel: 'Max networks', type: 'number' },
    ],
    filters: [
      { name: { contains: 'default' } },
      { maxVfolderCount: { greaterThanOrEqual: 10 } },
      { maxNetworkCount: { greaterThanOrEqual: 1 } },
      {
        AND: [
          { name: { contains: 'gpu' } },
          { maxVfolderCount: { lessThan: 100 } },
        ],
      },
    ],
  },
  {
    page: 'ReservoirPage / ModelStoreListPageV2',
    filterProperties: [
      {
        key: 'name',
        propertyLabel: 'Name',
        type: 'string',
        fixedOperator: 'contains',
      },
      {
        key: 'type',
        propertyLabel: 'Type',
        type: 'enum',
        strictSelection: true,
        options: [
          { label: 'MODEL', value: 'MODEL' },
          { label: 'PACKAGE', value: 'PACKAGE' },
        ],
      },
    ],
    filters: [
      { name: { contains: 'llama' } },
      { type: { equals: 'MODEL' } },
      { type: { notIn: ['PACKAGE'] } },
    ],
  },
  {
    page: 'LegacyRolePermissionTab (scalar valueMode)',
    filterProperties: [
      {
        key: 'entityType',
        propertyLabel: 'Entity type',
        type: 'string',
        valueMode: 'scalar',
      },
      {
        key: 'operation',
        propertyLabel: 'Operation',
        type: 'string',
        valueMode: 'scalar',
      },
    ],
    filters: [
      { entityType: 'vfolder' },
      { AND: [{ entityType: 'session' }, { operation: 'read' }] },
    ],
  },
];

describe('URL filter round-trip (no shared-link regression)', () => {
  it.each(
    PAGE_FIXTURES.flatMap(({ page, filterProperties, filters }) =>
      filters.map((filter) => ({
        page,
        filterProperties,
        filter,
        name: JSON.stringify(filter),
      })),
    ),
  )('$page — $name', ({ filterProperties, filter }) => {
    expect(roundTrip(filterProperties, filter)).toEqual(filter);
  });

  it('re-parses what it emitted (tokens are stable across a second cycle)', () => {
    const { filterProperties } = PAGE_FIXTURES[1];
    const first: GraphQLFilter = {
      AND: [{ email: { contains: 'a' } }, { role: { equals: 'ADMIN' } }],
    };
    expect(
      roundTrip(filterProperties, roundTrip(filterProperties, first)),
    ).toEqual(first);
  });

  it('keeps an empty filter empty', () => {
    expect(roundTrip(PAGE_FIXTURES[0].filterProperties, undefined)).toBe(
      undefined,
    );
    expect(roundTrip(PAGE_FIXTURES[0].filterProperties, {})).toBe(undefined);
  });

  it('preserves the OR combination mode', () => {
    const { filterProperties } = PAGE_FIXTURES[1];
    const filter: GraphQLFilter = {
      OR: [{ email: { contains: 'a' } }, { email: { contains: 'b' } }],
    };
    expect(roundTrip(filterProperties, filter, 'OR')).toEqual(filter);
  });
});

describe('token <-> condition value mapping', () => {
  const { filterProperties } = PAGE_FIXTURES[1];

  it('maps a boolean scalar property to an enum token', () => {
    const [token] = graphQLFilterToPowerSearchFilters(
      { isActive: true },
      filterProperties,
    );
    expect(token).toEqual({
      field: 'isActive',
      operator: 'equals',
      value: { type: 'enum', value: 'true' },
    });
  });

  it('maps an `in` list to an enum_list token', () => {
    const [token] = graphQLFilterToPowerSearchFilters(
      { role: { in: ['ADMIN', 'USER'] } },
      filterProperties,
    );
    expect(token.value).toEqual({
      type: 'enum_list',
      value: ['ADMIN', 'USER'],
    });
  });

  it('maps a datetime to an absolute-date token (second precision)', () => {
    const [token] = graphQLFilterToPowerSearchFilters(
      { createdAt: { after: '2026-01-02T03:04:05.000Z' } },
      PAGE_FIXTURES[0].filterProperties,
    );
    expect(token.value).toEqual({
      type: 'date_absolute',
      unixSeconds: Math.floor(Date.parse('2026-01-02T03:04:05.000Z') / 1000),
    });
  });

  it('keeps at most one condition per property when `singleCondition` is set', () => {
    const filters = graphQLFilterToPowerSearchFilters(
      { AND: [{ email: { contains: 'a' } }, { email: { contains: 'b' } }] },
      filterProperties,
    );
    expect(
      powerSearchFiltersToGraphQLFilter(filters, filterProperties, 'AND', true),
    ).toEqual({ email: { contains: 'b' } });
  });

  // `maxConditions` is what gates the AND/OR combinators on managers whose
  // filter input has no sub-filter fields (FR-3913).
  it('never emits a combinator when `maxConditions` is 1, even across properties', () => {
    const filters = graphQLFilterToPowerSearchFilters(
      { AND: [{ email: { contains: 'a' } }, { role: { equals: 'ADMIN' } }] },
      filterProperties,
    );
    // `singleCondition` alone is per-property, so it still emits AND here.
    expect(
      powerSearchFiltersToGraphQLFilter(filters, filterProperties, 'AND', true),
    ).toHaveProperty('AND');
    expect(
      powerSearchFiltersToGraphQLFilter(
        filters,
        filterProperties,
        'AND',
        false,
        1,
      ),
    ).toEqual({ role: { equals: 'ADMIN' } });
  });

  // Deduplicating into an object would keep the newest condition at the
  // *oldest* slot, so the tail-slice below would drop it for a stale sibling.
  it('keeps the newest condition when `singleCondition` and `maxConditions` combine', () => {
    const filters = graphQLFilterToPowerSearchFilters(
      {
        AND: [
          { email: { contains: 'old' } },
          { role: { equals: 'ADMIN' } },
          { email: { contains: 'new' } },
        ],
      },
      filterProperties,
    );
    expect(
      powerSearchFiltersToGraphQLFilter(
        filters,
        filterProperties,
        'AND',
        true,
        1,
      ),
    ).toEqual({ email: { contains: 'new' } });
  });

  it('keeps the newest `maxConditions` conditions', () => {
    const filters = graphQLFilterToPowerSearchFilters(
      {
        AND: [
          { email: { contains: 'a' } },
          { role: { equals: 'ADMIN' } },
          { isActive: true },
        ],
      },
      filterProperties,
    );
    expect(
      powerSearchFiltersToGraphQLFilter(
        filters,
        filterProperties,
        'AND',
        false,
        2,
      ),
    ).toEqual({ AND: [{ role: { equals: 'ADMIN' } }, { isActive: true }] });
  });

  it('leaves the filter untouched when `maxConditions` is not reached', () => {
    const filter: GraphQLFilter = {
      AND: [{ email: { contains: 'a' } }, { role: { equals: 'ADMIN' } }],
    };
    const filters = graphQLFilterToPowerSearchFilters(filter, filterProperties);
    expect(
      powerSearchFiltersToGraphQLFilter(
        filters,
        filterProperties,
        'AND',
        false,
        5,
      ),
    ).toEqual(filter);
  });
});

describe('BAIGraphQLPropertyFilter render', () => {
  it('renders the PowerSearch input', () => {
    render(
      <BAIGraphQLPropertyFilter
        data-testid="graphql-property-filter"
        filterProperties={PAGE_FIXTURES[1].filterProperties}
        value={{ email: { contains: 'lablup' } }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByTestId('graphql-property-filter')).toBeInTheDocument();
    // The root class hook `BAIPowerSearchAdapters.css` styles against.
    expect(
      screen
        .getByTestId('graphql-property-filter')
        .closest('.bai-power-search'),
    ).not.toBeNull();
  });
});

describe('to-many quantifier paths pack into one related row', () => {
  const LABEL_PROPERTIES: Array<FilterProperty> = [
    { key: 'metadata.name', propertyLabel: 'Name', type: 'string' },
    { key: 'labels.some.key', propertyLabel: 'Label key', type: 'string' },
    { key: 'labels.some.value', propertyLabel: 'Label value', type: 'string' },
  ];
  const some = (row: GraphQLFilter): GraphQLFilter => ({
    labels: { some: row },
  });
  const key = (v: string) => ({ key: { iEquals: v } });
  const value = (v: string) => ({ value: { iEquals: v } });

  it('merges a key chip and a value chip into one `some`', () => {
    expect(
      roundTrip(LABEL_PROPERTIES, {
        AND: [some(key('env')), some(value('prod'))],
      }),
    ).toEqual(some({ ...key('env'), ...value('prod') }));
  });

  it('keeps a filter made by the label token click stable across a re-serialization', () => {
    const clicked = some({ ...key('env'), ...value('prod') });
    expect(roundTrip(LABEL_PROPERTIES, clicked)).toEqual(clicked);
  });

  it('opens a second row when a leaf repeats (two key chips)', () => {
    expect(
      roundTrip(LABEL_PROPERTIES, {
        AND: [some(key('env')), some(key('team'))],
      }),
    ).toEqual({ AND: [some(key('env')), some(key('team'))] });
  });

  it('fills rows in chip order: key + two values', () => {
    expect(
      roundTrip(LABEL_PROPERTIES, {
        AND: [some(key('env')), some(value('prod')), some(value('dev'))],
      }),
    ).toEqual({
      AND: [some({ ...key('env'), ...value('prod') }), some(value('dev'))],
    });
  });

  it('leaves a single-leaf row and non-quantifier chips as they were', () => {
    expect(roundTrip(LABEL_PROPERTIES, some(key('env')))).toEqual(
      some(key('env')),
    );
    expect(
      roundTrip(LABEL_PROPERTIES, {
        AND: [{ metadata: { name: { iContains: 'a' } } }, some(key('env'))],
      }),
    ).toEqual({
      AND: [{ metadata: { name: { iContains: 'a' } } }, some(key('env'))],
    });
  });

  it('does not merge under OR, where chips are alternatives', () => {
    expect(
      roundTrip(
        LABEL_PROPERTIES,
        { OR: [some(key('env')), some(value('prod'))] },
        'OR',
      ),
    ).toEqual({ OR: [some(key('env')), some(value('prod'))] });
  });
});

describe('toV2GraphQLFilter', () => {
  it('returns undefined for an empty filter', () => {
    expect(toV2GraphQLFilter(undefined)).toBeUndefined();
    expect(toV2GraphQLFilter(null)).toBeUndefined();
    expect(toV2GraphQLFilter({})).toBeUndefined();
    expect(toV2GraphQLFilter({ AND: [] })).toBeUndefined();
  });
  it('keeps a filter without combinators as it is', () => {
    const filter = {
      name: { iContains: 'a' },
      entityId: { in: ['x', 'y'] },
      isActive: true,
    };
    expect(toV2GraphQLFilter(filter)).toEqual(filter);
  });
  it('wraps a single AND, OR or NOT in a list, nested ones included', () => {
    expect(
      toV2GraphQLFilter({
        NOT: { name: { equals: 'a' } },
        AND: [{ OR: { name: { equals: 'b' } } }, { state: { equals: 'X' } }],
        labels: { some: { NOT: { key: { equals: 'k' } } } },
      }),
    ).toEqual({
      NOT: [{ name: { equals: 'a' } }],
      AND: [{ OR: [{ name: { equals: 'b' } }] }, { state: { equals: 'X' } }],
      labels: { some: { NOT: [{ key: { equals: 'k' } }] } },
    });
  });
  it('drops null and empty combinators', () => {
    expect(
      toV2GraphQLFilter({ name: { equals: 'a' }, AND: null, OR: [{}] }),
    ).toEqual({ name: { equals: 'a' } });
  });
});
