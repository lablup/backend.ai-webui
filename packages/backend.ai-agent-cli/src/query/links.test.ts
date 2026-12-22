import { resolveRepoContext } from '../repo-context.js';
import { loadSchema } from '../search/schema-sdl.js';
import { parseDocument } from './document.js';
import { describe, expect, it } from 'vitest';
import {
  annotateLinks,
  annotateResult,
  LIST_RESOURCE_BY_TYPE,
  listLink,
  listResourceForRootField,
  NO_LINK_HINT,
  resolveLinkId,
  resourceForRootField,
  SELF_SCOPED_LIST_BY_ROOT_FIELD,
} from './links.js';

const UUID = '4a3b2c1d-0e9f-4a8b-9c7d-6e5f4a3b2c1d';
const globalId = (type: string, id: string) =>
  Buffer.from(`${type}:${id}`, 'utf8').toString('base64');

describe('resolveLinkId', () => {
  it('passes a uuid through, dashed or 32-hex', () => {
    expect(resolveLinkId(UUID)).toBe(UUID);
    expect(resolveLinkId(UUID.replaceAll('-', ''))).toBe(
      UUID.replaceAll('-', ''),
    );
  });

  it('decodes a Relay global id to the uuid the page takes', () => {
    expect(resolveLinkId(globalId('Session', UUID))).toBe(
      UUID,
    );
    expect(resolveLinkId(globalId('VFolder', UUID))).toBe(UUID);
  });

  it('refuses an id that is neither', () => {
    expect(resolveLinkId('row-0')).toBeUndefined();
    // Base64 that decodes to something with no uuid in it.
    expect(
      resolveLinkId(globalId('Session', 'not-a-uuid')),
    ).toBeUndefined();
    expect(
      resolveLinkId(Buffer.from(UUID).toString('base64')),
    ).toBeUndefined();
  });
});

describe('annotateLinks', () => {
  it('links a node carrying only a global id', () => {
    const value = { id: globalId('Session', UUID) };
    const links = annotateLinks(value, 'session', 'node', undefined);

    expect(links).toEqual([
      {
        path: 'node',
        resource: 'session',
        id: UUID,
        webui_path: `/session?sessionDetail=${UUID}`,
      },
    ]);
  });

  it('links a role to its uuid, from entityId or a global id', () => {
    for (const value of [
      { id: globalId('Role', UUID), entityId: UUID },
      { id: globalId('Role', UUID) },
    ]) {
      expect(
        annotateLinks(value, 'role', 'node', undefined)[0].webui_path,
      ).toBe(`/admin/rbac?roleDetail=${UUID}`);
    }
  });

  it('hints instead of linking when the id resolves to nothing', () => {
    const value = { id: 'row-0' } as Record<string, unknown>;
    expect(annotateLinks(value, 'session', 'node', undefined)).toEqual([]);
    expect(value.webui_link_hint).toBe(NO_LINK_HINT);
    expect(value.webui_path).toBeUndefined();
  });
});

describe('LIST_RESOURCE_BY_TYPE', () => {
  it('covers every list resource under its v2 type name', () => {
    expect(LIST_RESOURCE_BY_TYPE).toEqual({
      User: 'user',
      Agent: 'agent',
      ResourceGroup: 'resource_group',
      Project: 'project',
      ResourcePreset: 'resource_preset',
      Image: 'environment',
    });
  });
});

describe('listResourceForRootField', () => {
  const schema = loadSchema(resolveRepoContext(import.meta.dirname));
  const listOf = (field: string) =>
    listResourceForRootField(schema, 'Query', field);

  it('gives a singular root field no list link', () => {
    // Each of these resolves to a type that IS in `LIST_RESOURCE_BY_TYPE`, so
    // the type name alone would link it — but one row is not a list, and most
    // of those pages are admin-only.
    for (const field of [
      'user',
      'myUser',
      'agent',
      'project',
      'image',
      'resourcePreset',
      'resourceGroup',
    ]) {
      expect([field, listOf(field)]).toEqual([field, undefined]);
    }
  });

  it('still links every list-shaped root field the table covers', () => {
    const fields = [
      ['adminUsers', 'user'],
      ['adminUsersConnection', 'user'],
      ['adminProjectsConnection', 'project'],
      ['scopedUsers', 'user'],
      ['adminAgents', 'agent'],
      ['scopedAgents', 'agent'],
      ['adminProjects', 'project'],
      ['scopedProjects', 'project'],
      ['adminResourceGroups', 'resource_group'],
      ['scopedResourceGroups', 'resource_group'],
      ['adminResourcePresets', 'resource_preset'],
      ['publicResourcePresets', 'resource_preset'],
      ['adminImages', 'environment'],
      ['publicImages', 'environment'],
    ] as const;

    expect(fields.map(([field]) => [field, listOf(field)])).toEqual(
      fields.map(([field, resource]) => [field, resource]),
    );
  });

  it('leaves the per-row link of a singular root field alone', () => {
    // The list-shape rule is `listResourceForRootField`'s alone: a detail page
    // addresses one row, which is exactly what a singular field returns.
    expect(resourceForRootField(schema, 'Query', 'session')).toBe('session');
    expect(resourceForRootField(schema, 'Query', 'vfolder')).toBe('vfolder');
    expect(resourceForRootField(schema, 'Query', 'deployment')).toBe(
      'deployment',
    );
    expect(resourceForRootField(schema, 'Query', 'mySessions')).toBe(
      'session',
    );
  });

  it('gives a self-scoped root field no link', () => {
    // `myProjects` resolves to the same `Project` rows the admin field
    // returns, but the only project list lives on the admin-gated page.
    expect(listOf('myProjects')).toBeUndefined();
    // The admin-wide twin is unaffected.
    expect(listOf('adminProjects')).toBe('project');
  });

  it('applies the self-scoped override to Query only', () => {
    expect(
      listResourceForRootField(schema, 'Mutation', 'myProjects'),
    ).toBeUndefined();
  });

  it('names every self-scoped override for the reader', () => {
    expect(SELF_SCOPED_LIST_BY_ROOT_FIELD).toEqual({ myProjects: null });
  });
});

describe('link access marker', () => {
  it('marks a list link with the access its page demands', () => {
    expect(listLink('keypair', 'keypairs', undefined).requires).toBe('admin');
    expect(listLink('user', 'users', undefined).requires).toBe('admin');
    expect(listLink('agent', 'agents', undefined).requires).toBe('superadmin');
    expect(listLink('project', 'groups', undefined).requires).toBe(
      'superadmin',
    );
  });

  it('omits the marker on a page any authenticated account can open', () => {
    const link = listLink('my_environment', 'customized_images', undefined);
    expect(link).toEqual({
      path: 'customized_images',
      resource: 'my_environment',
      webui_path: '/my-environment',
    });
    expect('requires' in link).toBe(false);
    expect('requires' in listLink('session', 'sessions', undefined)).toBe(
      false,
    );
  });

  it('marks a per-row link on an admin-gated detail page too', () => {
    const encoded = globalId('Role', UUID);
    const [roleLink] = annotateLinks({ id: encoded }, 'role', 'node', undefined);
    expect(roleLink.resource).toBe('role');
    expect(roleLink.webui_path).toBe(`/admin/rbac?roleDetail=${UUID}`);
    expect(roleLink.requires).toBe('superadmin');
    expect(
      annotateLinks({ id: UUID }, 'artifact', 'node', undefined)[0].requires,
    ).toBe('admin');
    // A project-scope detail page still carries no marker.
    expect(
      annotateLinks({ id: UUID }, 'session', 'node', undefined)[0],
    ).not.toHaveProperty('requires');
  });
});

describe('annotateResult with root-field aliases', () => {
  const schema = loadSchema(resolveRepoContext(import.meta.dirname));
  const annotate = (
    result: unknown,
    fieldNameByResponseKey?: Record<string, string>,
  ) => annotateResult(schema, 'Query', result, undefined, fieldNameByResponseKey);

  it('resolves the schema field, not the alias, for a list link', () => {
    expect(
      annotate({ mine: { items: [{ id: 'p-1' }] } }, { mine: 'adminProjects' }),
    ).toEqual([
      {
        path: 'mine',
        resource: 'project',
        webui_path: '/admin/project',
        requires: 'superadmin',
      },
    ]);
  });

  it('does not let an alias trip the null self-scoped override', () => {
    // `myProjects` maps to `null` — "emit no link". Aliasing the admin-wide
    // field to that name used to suppress its link entirely.
    expect(
      annotate(
        { myProjects: { items: [{ id: 'p-1' }] } },
        { myProjects: 'adminProjects' },
      ),
    ).toEqual([
      {
        path: 'myProjects',
        resource: 'project',
        webui_path: '/admin/project',
        requires: 'superadmin',
      },
    ]);
  });

  it('keeps the response key in the path of a per-row link', () => {
    const links = annotate(
      { sessions: { items: [{ entityId: UUID }] } },
      { sessions: 'mySessions' },
    );
    expect(links).toEqual([
      {
        path: 'sessions.items[0]',
        resource: 'session',
        id: UUID,
        webui_path: `/session?sessionDetail=${UUID}`,
      },
    ]);
  });

  it('treats a missing map as identity, unchanged from before', () => {
    const result = { mySessions: { items: [{ entityId: UUID }] } };
    expect(annotate(result)).toEqual(
      annotate(result, { mySessions: 'mySessions' }),
    );
    expect(annotate({ myProjects: { items: [{ id: 'p-1' }] } })).toEqual([]);
  });

  it.each(['constructor', 'toString', '__proto__'] as const)(
    'links a list field aliased as the dangerous name %s, from a null-prototype map',
    (alias) => {
      // A plain `{}` inherits these three from `Object.prototype`, so a
      // response-key lookup for any of them is truthy before the real field
      // name is ever recorded. `parseDocument` is the code that actually
      // builds this map in production; go through it rather than hand-rolling
      // one, so the assertion below is on the real fix.
      const { operations } = parseDocument(
        `query { ${alias}: adminProjects { items { id } } }`,
      );
      const map = operations[0].rootFieldByResponseKey;
      expect(map[alias]).toBe('adminProjects');
      expect(Object.getPrototypeOf(map)).toBeNull();

      expect(annotate({ [alias]: { items: [{ id: 'p-1' }] } }, map)).toEqual([
        {
          path: alias,
          resource: 'project',
          webui_path: '/admin/project',
          requires: 'superadmin',
        },
      ]);
    },
  );
});
