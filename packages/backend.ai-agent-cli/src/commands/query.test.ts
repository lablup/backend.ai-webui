import { EXIT } from '../errors.js';
import { clearManagerVersionCache } from '../manager.js';
import { ALLOWED_MUTATION_NAMES } from '../mutation-allowlist.js';
import {
  executableSchema,
  parseDocument,
  parseVariables,
  selectedSchemaIds,
  validateAgainstSchema,
} from '../query/document.js';
import { resolveRepoContext } from '../repo-context.js';
import { runCli } from '../run.js';
import { saveSession } from '../session.js';
import { buildASTSchema, parse, validateSchema } from 'graphql';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ENDPOINT = 'http://manager.example.com:8090';
const WEBUI = 'https://fr-3768.localhost:1355';
const SESSION_ID = 'abcdefghijklmnopqrstuvwxyz012345';

/** The command reads the checkout's SDL, so it must run inside one. */
const cwd = import.meta.dirname;

let out: string[];
let err: string[];
let fetchMock: ReturnType<typeof vi.fn>;

const io = {
  stdout: (chunk: string) => out.push(chunk),
  stderr: (chunk: string) => err.push(chunk),
};

const run = (argv: string[]) => runCli({ argv, cwd, io });

/**
 * The manager: GraphQL answers `body`, and the version probe the alignment
 * gate makes 404s, so the gate stays silent unless a test opts into
 * `stubManager`.
 */
const stubFetch = (body: unknown) => {
  fetchMock = vi.fn(async (input: Parameters<typeof fetch>[0]) =>
    isGql(input)
      ? new Response(JSON.stringify(body), { status: 200 })
      : new Response('{}', { status: 404 }),
  );
  vi.stubGlobal('fetch', fetchMock);
};

/** The same, with a manager version the gate can read. */
const stubManager = (version: string, body: unknown) => {
  fetchMock = vi.fn(async (input: Parameters<typeof fetch>[0]) =>
    isGql(input)
      ? new Response(JSON.stringify(body), { status: 200 })
      : new Response(JSON.stringify({ version, commit: 'abc1234' }), {
          status: 200,
        }),
  );
  vi.stubGlobal('fetch', fetchMock);
};

const isGql = (input: Parameters<typeof fetch>[0]) =>
  String(input).endsWith('/api/admin/gql');

/** GraphQL calls only; the gate's version probes are not the subject. */
const gqlCalls = () =>
  fetchMock.mock.calls.filter(([input]) => isGql(input));

const jsonOut = () => JSON.parse(out.join('')) as { data: Record<string, any> };
const jsonErr = () =>
  JSON.parse(err.join('')) as {
    code: string;
    error: string;
    hint?: string;
    suggestions?: string[];
  };

/** A per-row uuid — the form the WebUI pages actually take. */
const rowUuid = (index: number) =>
  `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`;

const globalId = (type: string, id: string) =>
  Buffer.from(`${type}:${id}`, 'utf8').toString('base64');

const sessionItems = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: globalId('Session', rowUuid(index)),
    entityId: rowUuid(index),
    name: `session-${index}`,
    tag: 'x'.repeat(400),
  }));

beforeEach(() => {
  out = [];
  err = [];
  process.env.BAI_AGENT_CONFIG_DIR = mkdtempSync(
    join(tmpdir(), 'bai-agent-query-'),
  );
  saveSession({
    endpoint: ENDPOINT,
    webui: WEBUI,
    sessionId: SESSION_ID,
    savedAt: '2026-08-29T00:00:00.000Z',
  });
  stubFetch({ data: {} });
  clearManagerVersionCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearManagerVersionCache();
});

describe('SDL pre-validation', () => {
  it('exits 1 with schema_mismatch before any fetch', async () => {
    await expect(
      run([
        'query',
        'query { mySessions(limit: 1, offset: 0) { items { nope_field } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.error);

    expect(fetchMock).not.toHaveBeenCalled();
    const envelope = jsonErr();
    expect(envelope.code).toBe('schema_mismatch');
    expect(envelope.suggestions?.join(' ')).toContain('nope_field');
    // The hint names a type the reader can actually look up.
    expect(envelope.hint).toBe('bai-agent schema show Session');
  });

  it('falls back to the root type when the bad field is on Query', async () => {
    await expect(
      run(['query', 'query { totally_unknown_root_field }', '--json']),
    ).resolves.toBe(EXIT.error);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(jsonErr().hint).toBe('bai-agent schema show Query');
  });

  it('falls back to the root field when no type can be pulled', async () => {
    await expect(
      run([
        'query',
        'query Unused($x: Int) { myUser { email } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.error);
    expect(fetchMock).not.toHaveBeenCalled();
    // "Variable "$x" is never used" names no type at all.
    expect(jsonErr().hint).toBe('bai-agent schema show Query.myUser');
  });

  it('skips the built-in scalar a nullability complaint names', async () => {
    await expect(
      run([
        'query',
        'mutation($name: String) { adminEnableNotificationChannelType(name: $name) { name } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.error);
    expect(fetchMock).not.toHaveBeenCalled();
    const envelope = jsonErr();
    expect(envelope.suggestions?.join(' ')).toContain(
      'expecting type "String!"',
    );
    // `schema show String` would exit 5; the field the argument belongs to does not.
    expect(envelope.hint).toBe('bai-agent schema show Mutation.adminEnableNotificationChannelType');
  });

  it('rejects a document with more than one operation, with no fetch', async () => {
    await expect(
      run([
        'query',
        'query A { user { email } } query B { user { username } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.usage);
    expect(fetchMock).not.toHaveBeenCalled();
    const envelope = jsonErr();
    expect(envelope.code).toBe('usage');
    expect(envelope.error).toContain('2 operations (A, B)');
    expect(envelope.hint).toContain('query');
  });

  it('rejects a syntactically broken document', async () => {
    await expect(run(['query', 'query { user {', '--json'])).resolves.toBe(
      EXIT.error,
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(jsonErr().code).toBe('schema_mismatch');
  });
});

describe('the @oneOf default-value schema error', () => {
  const ONE_OF_DEFAULT = /^OneOf input field .+ cannot have a default value\.$/;
  const build = (sdl: string) =>
    buildASTSchema(parse(sdl), { assumeValidSDL: true });

  it('is skipped, so documents validate against the shipped schema', () => {
    const schema = executableSchema(resolveRepoContext(cwd));
    expect(
      validateSchema(schema).some((error) => ONE_OF_DEFAULT.test(error.message)),
    ).toBe(true);
    expect(() =>
      validateAgainstSchema(schema, parse('query { myUser { email } }')),
    ).not.toThrow();
  });

  it('stops collecting document errors at 100', () => {
    const schema = executableSchema(resolveRepoContext(cwd));
    const fields = Array.from({ length: 150 }, (_, index) => `f${index}`);
    expect(() =>
      validateAgainstSchema(
        schema,
        parse(`query { myUser { ${fields.join(' ')} } }`),
      ),
    ).toThrowError(
      expect.objectContaining({
        suggestions: expect.arrayContaining([
          'Too many validation errors, error limit reached. Validation aborted.',
        ]),
      }),
    );
  });

  it('is the only schema error skipped', () => {
    const schema = build(
      'directive @oneOf on INPUT_OBJECT\ninput Pick @oneOf { a: Int = null }\ntype Empty\ntype Query { a(pick: Pick): Int }',
    );
    expect(() =>
      validateAgainstSchema(schema, parse('query { a }')),
    ).toThrowError(
      expect.objectContaining({
        code: 'schema_mismatch',
        suggestions: [
          expect.stringContaining('Type Empty must define one or more fields'),
        ],
      }),
    );
  });
});

describe('the mutation allow-list', () => {
  const CREATE_VFOLDER =
    'mutation { createVFolder(input: {name: "x"}) { id } }';

  it('refuses every mutation without --allow-mutation, with no fetch', async () => {
    await expect(run(['query', CREATE_VFOLDER, '--json'])).resolves.toBe(
      EXIT.mutationRefused,
    );
    expect(fetchMock).not.toHaveBeenCalled();
    const envelope = jsonErr();
    expect(envelope.code).toBe('mutation_refused');
    expect(envelope.error).toContain('--allow-mutation');
    expect(envelope.hint).toBe('/data');
  });

  it('refuses a non-allow-listed mutation even with the flag, hinting its page', async () => {
    await expect(
      run([
        'query',
        'mutation { deleteUser(id: "00000000-0000-4000-8000-000000000001") { id } }',
        '--allow-mutation',
        '--json',
      ]),
    ).resolves.toBe(EXIT.mutationRefused);
    expect(fetchMock).not.toHaveBeenCalled();
    const envelope = jsonErr();
    expect(envelope.error).toContain('not on the allow-list');
    expect(envelope.hint).toBe('/admin/users?tab=users');
    expect(envelope.suggestions?.[0]).toContain(ALLOWED_MUTATION_NAMES[0]);
  });

  it('points a refused preset mutation at the Environment page', async () => {
    await expect(
      run([
        'query',
        'mutation { createResourcePreset(input: {name: "p", resourceGroupId: "00000000-0000-4000-8000-000000000001", resourceSlots: []}) { id } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.mutationRefused);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(jsonErr().hint).toBe('/admin/environment');
  });

  it('never allow-lists a destructive field', () => {
    expect(
      ALLOWED_MUTATION_NAMES.filter((name) =>
        /delete|purge|terminate|revoke|disassociate|unload/i.test(name),
      ),
    ).toEqual([]);
  });

  it('executes an allow-listed mutation when the flag is given', async () => {
    stubFetch({ data: { createVFolder: { id: 'vf-9' } } });

    await expect(
      run(['query', CREATE_VFOLDER, '--allow-mutation', '--json']),
    ).resolves.toBe(EXIT.ok);
    expect(gqlCalls()).toHaveLength(1);
    expect(jsonOut().data.result.createVFolder.id).toBe('vf-9');
  });
});

describe('variables', () => {
  it('parses --var as JSON when it parses, else as a string', () => {
    expect(
      parseVariables(['limit=10', 'name=alpha', 'on=true', 'ids=["a","b"]']),
    ).toEqual({ limit: 10, name: 'alpha', on: true, ids: ['a', 'b'] });
  });

  it('rejects a --var without an =', () => {
    expect(() => parseVariables(['limit'])).toThrow(/k=v/);
  });

  it('sends repeated --var flags as query variables', async () => {
    stubFetch({ data: { mySessions: { items: [] } } });

    await expect(
      run([
        'query',
        'query Sessions($limit: Int!) { mySessions(limit: $limit, offset: 0) { items { id } } }',
        '--var',
        'limit=2',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const body = JSON.parse(String(gqlCalls()[0][1].body)) as {
      variables: Record<string, unknown>;
    };
    expect(body.variables).toEqual({ limit: 2 });
    expect(jsonOut().data.variables).toEqual({ limit: 2 });
  });
});

describe('--max-bytes', () => {
  const DOC =
    'query { mySessions(limit: 40, offset: 0) { items { id entityId name tag } } }';

  it('cuts the result to the budget and lists the truncated paths', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(40) } } });

    await expect(
      run(['query', DOC, '--max-bytes', '2000', '--json']),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    expect(data.truncated.length).toBeGreaterThan(0);
    // Deepest-first: a leaf string is cut before the array around it.
    expect(data.truncated[0]).toMatch(/items\[\d+\]\.tag$/);
    expect(data.result.mySessions.items.length).toBeLessThan(40);
  });

  it('never cuts an id, so every surviving link still resolves', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(40) } } });

    await expect(
      run(['query', DOC, '--max-bytes', '2000', '--json']),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    expect(data.truncated.filter((path: string) => /\.(entityId|id)$/.test(path)))
      .toEqual([]);
    for (const link of data.links) {
      expect(link.id).not.toContain('…');
      expect(link.webui_path).toBe(`/session?sessionDetail=${link.id}`);
    }
  });

  it('drops the links of rows that did not survive the cut', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(40) } } });

    await expect(
      run(['query', DOC, '--max-bytes', '2000', '--json']),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    expect(data.links).toHaveLength(data.result.mySessions.items.length);
    expect(data.links.length).toBeLessThan(40);
  });

  it('leaves a small result untouched', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(1) } } });

    await expect(run(['query', DOC, '--json'])).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.truncated).toEqual([]);
  });

  it('rejects a non-positive budget', async () => {
    await expect(
      run(['query', DOC, '--max-bytes', '0', '--json']),
    ).resolves.toBe(EXIT.usage);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('webui link annotation', () => {
  it('annotates session nodes and lists them in the envelope', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(2) } } });

    await expect(
      run([
        'query',
        'query { mySessions(limit: 2, offset: 0) { items { id entityId name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    expect(data.links).toHaveLength(2);
    expect(data.links[0]).toMatchObject({
      path: 'mySessions.items[0]',
      resource: 'session',
      id: rowUuid(0),
      webui_path: `/session?sessionDetail=${rowUuid(0)}`,
      webui_url: `${WEBUI}/session?sessionDetail=${rowUuid(0)}`,
    });
    // The annotation is on the node itself, not only in `links`.
    expect(data.result.mySessions.items[1].webui_path).toBe(
      `/session?sessionDetail=${rowUuid(1)}`,
    );
  });

  it('decodes the Relay global id when only `id` was selected', async () => {
    stubFetch({
      data: {
        mySessions: {
          items: [{ id: globalId('Session', rowUuid(7)) }],
        },
      },
    });

    await expect(
      run([
        'query',
        'query { mySessions(limit: 1, offset: 0) { items { id } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    // The base64 global id itself opens nothing — the page takes the uuid.
    expect(jsonOut().data.links[0]).toMatchObject({
      id: rowUuid(7),
      webui_path: `/session?sessionDetail=${rowUuid(7)}`,
    });
  });

  it('links the created folder of a createVFolder payload', async () => {
    stubFetch({
      data: {
        createVFolder: { id: globalId('VFolder', rowUuid(3)) },
      },
    });

    await expect(
      run([
        'query',
        'mutation { createVFolder(input: {name: "x"}) { id } }',
        '--allow-mutation',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([
      {
        path: 'createVFolder',
        resource: 'vfolder',
        id: rowUuid(3),
        webui_path: `/data?folder=${rowUuid(3)}`,
        webui_url: `${WEBUI}/data?folder=${rowUuid(3)}`,
      },
    ]);
  });

  it('hints instead of linking when the id resolves to no uuid', async () => {
    stubFetch({
      data: { mySessions: { items: [{ id: 'row-0' }] } },
    });

    await expect(
      run([
        'query',
        'query { mySessions(limit: 1, offset: 0) { items { id } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    expect(data.links).toEqual([]);
    const node = data.result.mySessions.items[0];
    expect(node.webui_path).toBeUndefined();
    expect(node.webui_link_hint).toContain('select entityId');
  });

  it('prefers --webui over the stored origin', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(1) } } });

    await run([
      'query',
      'query { mySessions(limit: 1, offset: 0) { items { id entityId } } }',
      '--webui',
      'https://ui.example.com',
      '--json',
    ]);
    expect(jsonOut().data.links[0].webui_url).toBe(
      `https://ui.example.com/session?sessionDetail=${rowUuid(0)}`,
    );
  });

  it('leaves an unmapped root field alone', async () => {
    stubFetch({ data: { myClientIp: { clientIp: '10.0.0.1' } } });

    await expect(
      run(['query', 'query { myClientIp { clientIp } }', '--json']),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });
});

describe('list-page links', () => {
  it('points an adminUsers result at the users list page', async () => {
    stubFetch({
      data: {
        adminUsers: {
          items: [
            { id: 'VXNlcjow', username: 'alice' },
            { id: 'VXNlcjox', username: 'bob' },
          ],
        },
      },
    });

    await expect(
      run([
        'query',
        'query { adminUsers(limit: 2, offset: 0) { items { id username } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    // One link per root field, not per row, and no id: the page addresses none.
    expect(data.links).toEqual([
      {
        path: 'adminUsers',
        resource: 'user',
        webui_path: '/admin/users?tab=users',
        webui_url: `${WEBUI}/admin/users?tab=users`,
        requires: 'admin',
      },
    ]);
    expect(data.result.adminUsers.items[0].webui_path).toBeUndefined();
  });

  it('points an adminResourcePresets result at the environment preset tab', async () => {
    stubFetch({
      data: { adminResourcePresets: { items: [{ name: 'gpu-1' }] } },
    });

    await expect(
      run([
        'query',
        'query { adminResourcePresets(limit: 1, offset: 0) { items { name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([
      {
        path: 'adminResourcePresets',
        resource: 'resource_preset',
        webui_path: '/admin/environment?tab=preset',
        webui_url: `${WEBUI}/admin/environment?tab=preset`,
        requires: 'admin',
      },
    ]);
  });

  it('covers the other list-only root fields the manual points at', async () => {
    stubFetch({
      data: {
        adminAgents: { items: [{ id: 'agent-1' }] },
        adminResourceGroups: { items: [{ name: 'default' }] },
        adminProjects: { items: [{ id: 'g-1' }] },
      },
    });

    await expect(
      run([
        'query',
        `query {
          adminAgents(limit: 1, offset: 0) { items { id } }
          adminResourceGroups(limit: 1, offset: 0) { items { name } }
          adminProjects(limit: 1, offset: 0) { items { id } }
        }`,
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(
      jsonOut().data.links.map((link: any) => [
        link.resource,
        link.webui_path,
        link.requires,
      ]),
    ).toEqual([
      ['agent', '/admin/agent?tab=agents', 'superadmin'],
      ['resource_group', '/admin/agent?tab=resourceGroup', 'superadmin'],
      ['project', '/admin/project', 'superadmin'],
    ]);
  });

  it('emits no link for myProjects: the only project list is admin-only', async () => {
    stubFetch({
      data: {
        myProjects: {
          items: [{ id: 'UHJvamVjdDow', name: 'default' }],
          totalCount: 1,
        },
      },
    });

    await expect(
      run([
        'query',
        'query { myProjects(limit: 1, offset: 0) { items { id name } totalCount } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([]);
  });

  it('emits no list link for a root field that came back empty', async () => {
    stubFetch({ data: { adminResourcePresets: { items: [] } } });

    await expect(
      run([
        'query',
        'query { adminResourcePresets(limit: 1, offset: 0) { items { name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });

  it('points an image list at the environment page', async () => {
    stubFetch({
      data: {
        adminImages: {
          items: [{ id: 'SW1hZ2U6MA==' }],
          totalCount: 1,
        },
      },
    });

    await expect(
      run([
        'query',
        'query { adminImages(limit: 1, offset: 0) { items { id } totalCount } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([
      {
        path: 'adminImages',
        resource: 'environment',
        webui_path: '/admin/environment',
        webui_url: `${WEBUI}/admin/environment`,
        requires: 'admin',
      },
    ]);
  });

  it('emits no list link for a list whose items came back empty', async () => {
    stubFetch({ data: { adminUsers: { items: [], totalCount: 0 } } });

    await expect(
      run([
        'query',
        'query { adminUsers(limit: 2, offset: 0) { items { id } totalCount } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });

  it('keeps the list link when the list carries rows', async () => {
    stubFetch({
      data: {
        adminUsers: { items: [{ id: 'VXNlcjow' }], totalCount: 1 },
      },
    });

    await expect(
      run([
        'query',
        'query { adminUsers(limit: 2, offset: 0) { items { id } totalCount } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(
      jsonOut().data.links.map((link: any) => link.webui_path),
    ).toEqual(['/admin/users?tab=users']);
  });

  it('emits no list link for a connection whose edges came back empty', async () => {
    stubFetch({ data: { adminUsersConnection: { edges: [] } } });

    await expect(
      run([
        'query',
        'query { adminUsersConnection(first: 2) { edges { node { id } } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });

  it('keeps the list link when the connection carries rows', async () => {
    stubFetch({
      data: {
        adminUsersConnection: { edges: [{ node: { id: 'VXNlcjow' } }] },
      },
    });

    await expect(
      run([
        'query',
        'query { adminUsersConnection(first: 2) { edges { node { id } } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(
      jsonOut().data.links.map((link: any) => link.webui_path),
    ).toEqual(['/admin/users?tab=users']);
  });

  it('emits no list link for a singular root field', async () => {
    // `Query.myUser` returns `User`, the same type `adminUsers` lists — but the
    // users page is a list of many, and it is admin-only, so a regular account
    // asking for its own row would have got a link it cannot open.
    stubFetch({ data: { myUser: { email: 'alice@example.com' } } });

    await expect(
      run(['query', 'query { myUser { email } }', '--json']),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });

  it('emits no list link for a singular image or agent either', async () => {
    stubFetch({
      data: {
        image: { name: 'python' },
        agent: { name: 'agent-1' },
      },
    });

    await expect(
      run([
        'query',
        `query {
          image(id: "00000000-0000-4000-8000-000000000001") { name }
          agent(id: "00000000-0000-4000-8000-000000000002") { name }
        }`,
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);
    expect(jsonOut().data.links).toEqual([]);
  });
});

describe('root-field aliases', () => {
  it('reads the schema field, not the alias, for a list link', async () => {
    // The alias happens to be a self-scoped root field's name. It must not
    // suppress the admin project list link.
    stubFetch({
      data: { myProjects: { items: [{ id: rowUuid(3), name: 'default' }] } },
    });

    await expect(
      run([
        'query',
        'query { myProjects: adminProjects(limit: 1, offset: 0) { items { id name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([
      {
        path: 'myProjects',
        resource: 'project',
        webui_path: '/admin/project',
        webui_url: `${WEBUI}/admin/project`,
        requires: 'superadmin',
      },
    ]);
  });

  it('annotates per-row links under an aliased root field', async () => {
    // The alias used to resolve no root field at all, so an aliased session
    // query silently got no links.
    stubFetch({ data: { sessions: { items: sessionItems(2) } } });

    await expect(
      run([
        'query',
        'query { sessions: mySessions(limit: 2, offset: 0) { items { id entityId name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const data = jsonOut().data;
    // The path uses the response key, so it still resolves inside `result`.
    expect(data.links.map((link: any) => link.path)).toEqual([
      'sessions.items[0]',
      'sessions.items[1]',
    ]);
    expect(data.links[0]).toMatchObject({
      resource: 'session',
      id: rowUuid(0),
      webui_path: `/session?sessionDetail=${rowUuid(0)}`,
    });
    expect(data.result.sessions.items[1].webui_path).toBe(
      `/session?sessionDetail=${rowUuid(1)}`,
    );
  });

  it.each(['constructor', 'toString', '__proto__'] as const)(
    'still links a list field aliased as the dangerous name %s',
    async (alias) => {
      // These aliases collide with inherited `Object.prototype` members on a
      // plain response-key dictionary, which used to make the real field name
      // ('adminImages') silently never get recorded — and the link vanish.
      stubFetch({
        data: { [alias]: { items: [{ id: rowUuid(3) }] } },
      });

      await expect(
        run([
          'query',
          `query { ${alias}: adminImages(limit: 1, offset: 0) { items { id } } }`,
          '--json',
        ]),
      ).resolves.toBe(EXIT.ok);

      expect(jsonOut().data.links).toEqual([
        {
          path: alias,
          resource: 'environment',
          webui_path: '/admin/environment',
          webui_url: `${WEBUI}/admin/environment`,
          requires: 'admin',
        },
      ]);
    },
  );

  it('leaves an unaliased document behaving exactly as before', async () => {
    stubFetch({
      data: { myProjects: { items: [{ id: 'UHJvamVjdDow', name: 'default' }] } },
    });

    await expect(
      run([
        'query',
        'query { myProjects(limit: 1, offset: 0) { items { id name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(jsonOut().data.links).toEqual([]);
  });
});

describe('auth', () => {
  it('exits 3 with a login hint when nothing is stored', async () => {
    process.env.BAI_AGENT_CONFIG_DIR = mkdtempSync(
      join(tmpdir(), 'bai-agent-query-empty-'),
    );

    await expect(
      run([
        'query',
        'query { myUser { email } }',
        '--endpoint',
        ENDPOINT,
        '--json',
      ]),
    ).resolves.toBe(EXIT.authRequired);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(jsonErr().hint).toBe(`bai-agent login --endpoint ${ENDPOINT}`);
  });
});

describe('--json links notice', () => {
  it('prints a links summary to stderr, not stdout', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(1) } } });

    await expect(
      run([
        'query',
        'query { mySessions(limit: 1, offset: 0) { items { id entityId name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    const notice = err.join('');
    expect(notice).toBe(
      `links: 1 — session ${WEBUI}/session?sessionDetail=${rowUuid(0)}\n`,
    );
    expect(jsonOut().data.links).toHaveLength(1);
  });

  it('names the access an admin-only page demands', async () => {
    stubFetch({
      data: { adminResourcePresets: { items: [{ name: 'gpu-1' }] } },
    });

    await expect(
      run([
        'query',
        'query { adminResourcePresets(limit: 1, offset: 0) { items { name } } }',
        '--json',
      ]),
    ).resolves.toBe(EXIT.ok);

    expect(err.join('')).toBe(
      `links: 1 — resource_preset (admin) ${WEBUI}/admin/environment?tab=preset\n`,
    );
  });
});

describe('text output', () => {
  it('mirrors the JSON surface', async () => {
    stubFetch({ data: { mySessions: { items: sessionItems(1) } } });

    await expect(
      run([
        'query',
        'query { mySessions(limit: 1, offset: 0) { items { id entityId name } } }',
      ]),
    ).resolves.toBe(EXIT.ok);

    const printed = out.join('');
    expect(printed).toContain('operation:');
    expect(printed).toContain(`/session?sessionDetail=${rowUuid(0)}`);
    expect(printed).toContain('session-0');
  });
});

describe('selectedSchemaIds', () => {
  const schema = executableSchema(resolveRepoContext(cwd));
  const ids = (source: string, variables?: Record<string, unknown>) =>
    selectedSchemaIds(schema, parseDocument(source).document, variables);

  it('names every selected field by the type that declares it', () => {
    expect(
      ids('query { mySessions(limit: 1, offset: 0) { items { state } } }'),
    ).toEqual(
      expect.arrayContaining(['Query.mySessions', 'Session.state']),
    );
  });

  it('names an enum literal by its enum, and a variable by its type', () => {
    expect(
      ids(
        'query { adminAgents(filter: { status: { equals: ALIVE } }) { items { name } } }',
      ),
    ).toContain('AgentStatus.ALIVE');
    expect(
      ids(
        'query Agents($f: AgentFilter) { adminAgents(filter: $f) { items { name } } }',
      ),
    ).toContain('AgentFilter');
  });

  it('falls back to the parent type for a meta field, and repeats no id', () => {
    const found = ids(
      'query { mySessions(limit: 1, offset: 0) { items { __typename state } } }',
    );
    expect(found).toContain('Session');
    expect(found).toHaveLength(new Set(found).size);
  });

  it('leaves a built-in scalar variable out', () => {
    expect(
      ids(
        'query Sessions($limit: Int) { mySessions(limit: $limit) { totalCount } }',
      ),
    ).not.toContain('Int');
  });

  // An input-object field carries its own marker while its type usually does
  // not, so naming only the type would let an older manager look aligned.
  it('names an input-object field written inline in an argument', () => {
    expect(
      ids(
        'query { adminRuntimeVariants(filter: { AND: [{ name: { equals: "vllm" } }] }) { totalCount } }',
      ),
    ).toEqual(
      expect.arrayContaining([
        'AdminRuntimeVariantFilter.AND',
        'AdminRuntimeVariantFilter.name',
        'StringFilter.equals',
      ]),
    );
  });

  it('names an input-object field supplied through a variable value', () => {
    const found = ids(
      'query Variants($filter: AdminRuntimeVariantFilter) { adminRuntimeVariants(filter: $filter) { totalCount } }',
      { filter: { AND: [{ name: { equals: 'vllm' } }] } },
    );
    expect(found).toEqual(
      expect.arrayContaining([
        'AdminRuntimeVariantFilter',
        'AdminRuntimeVariantFilter.AND',
        'AdminRuntimeVariantFilter.name',
        'StringFilter.equals',
      ]),
    );
    expect(found).toHaveLength(new Set(found).size);
  });

  it('skips a variable key the input type does not declare', () => {
    expect(
      ids(
        'query Variants($filter: AdminRuntimeVariantFilter) { adminRuntimeVariants(filter: $filter) { totalCount } }',
        { filter: { nope: 1 } },
      ),
    ).not.toContain('AdminRuntimeVariantFilter.nope');
  });

  it('reads no variable value when none was supplied', () => {
    expect(
      ids(
        'query Variants($filter: AdminRuntimeVariantFilter) { adminRuntimeVariants(filter: $filter) { totalCount } }',
      ),
    ).toEqual(expect.arrayContaining(['AdminRuntimeVariantFilter']));
  });
});

describe('version alignment', () => {
  // Older than every `Added in` marker in the committed SDL.
  const OLD = '20.03.0';
  const DOC =
    'query { mySessions(limit: 1, offset: 0) { items { state } } }';

  /** Every document the run actually sent to the manager. */
  const sentDocuments = () =>
    gqlCalls().map(([, init]) => String(init?.body ?? ''));

  it('warns on stderr and carries the verdict in --json', async () => {
    stubManager(OLD, { data: { mySessions: { items: [] } } });

    await expect(run(['query', DOC, '--json'])).resolves.toBe(EXIT.ok);

    expect(err.join('')).toContain(
      `warning: schema is not aligned with manager ${OLD}`,
    );
    const { alignment } = jsonOut().data;
    expect(alignment.aligned).toBe(false);
    expect(alignment.newer.map((finding: { id: string }) => finding.id)).toContain(
      'Session.state',
    );
  });

  it('refuses under --strict without sending the document', async () => {
    stubManager(OLD, { data: { mySessions: { items: [] } } });

    await expect(run(['query', DOC, '--strict', '--json'])).resolves.toBe(
      EXIT.error,
    );

    expect(
      sentDocuments().some((body) => body.includes('mySessions')),
    ).toBe(false);
    const envelope = jsonErr();
    expect(envelope.code).toBe('version_mismatch');
    expect(envelope.hint).toBe(`bai-agent schema sync --tag ${OLD}`);
  });

  // The filter's own fields are checked as well as the filter type, so a
  // variable value cannot carry a field the manager lacks.
  it('refuses a variable value carrying a field the manager lacks', async () => {
    stubManager('26.4.2', { data: { adminRuntimeVariants: { totalCount: 0 } } });

    await expect(
      run([
        'query',
        'query Variants($filter: AdminRuntimeVariantFilter) { adminRuntimeVariants(filter: $filter) { totalCount } }',
        '--var',
        'filter={"AND":[{"name":{"equals":"vllm"}}]}',
        '--strict',
        '--json',
      ]),
    ).resolves.toBe(EXIT.error);

    expect(
      sentDocuments().some((body) => body.includes('adminRuntimeVariants')),
    ).toBe(false);
    expect(jsonErr().code).toBe('version_mismatch');
  });

  it('says the check was skipped under --strict when the version cannot be read', async () => {
    stubFetch({ data: { mySessions: { items: [] } } });

    await expect(run(['query', DOC, '--strict', '--json'])).resolves.toBe(
      EXIT.ok,
    );
    expect(err.join('')).toContain('alignment was not checked');
    expect(jsonOut().data.alignment).toBeUndefined();
  });
});
