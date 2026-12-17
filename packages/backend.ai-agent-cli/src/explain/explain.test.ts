import { renderExplain } from '../commands/explain.js';
import { CliError } from '../errors.js';
import { resolveRepoContext } from '../repo-context.js';
import { resolveDocsVersion } from '../search/engine.js';
import { explain } from './explain.js';
import { describe, expect, it } from 'vitest';

const context = resolveRepoContext(import.meta.dirname);
// `next` on a prerelease checkout, `major.minor` on a release branch.
const docsVersion = resolveDocsVersion(context);

const run = (target: string, lang = 'en') => explain(context, { target, lang });

describe('explain, fully curated field value', () => {
  const data = run('Agent.status=ALIVE');

  it('tags every piece with where it came from', () => {
    expect(data.schema.derived).toBe('auto');
    expect(data.label.derived).toBe('heuristic');
    expect(data.concept.derived).toBe('curated');
    expect(data.meaning.derived).toBe('curated');
    expect(data.docs.derived).toBe('curated');
    expect(data.value?.derived).toBe('curated');
  });

  it('answers with the UI label, the concept and a deployed-docs link', () => {
    expect(data.label.label).toBe('Status');
    expect(data.label.key).toBe('agent.Status');
    expect(data.concept.id).toBe('agent');
    expect(data.meaning.text).toMatch(/reporting in/);
    expect(data.docs.url).toBe(
      `https://webui.docs.backend.ai/${docsVersion}/en/admin_menu.html#admin_menu-manage-agent-nodes`,
    );
    expect(data.value?.label).toBe('Alive');
    expect(data.value?.variant).toBe('success');
  });
});

describe('explain, unmapped field', () => {
  const data = run('StorageVolume.name');

  it('still answers with the auto pieces', () => {
    expect(data.schema.derived).toBe('auto');
    expect(data.schema.typeName).toBe('StorageVolume');
    expect(data.schema.path).toMatch(/^data\/schema\.graphql:\d+$/);
    expect(data.label.derived).toBe('auto');
  });

  it('reports the curated pieces as MISSING rather than guessing', () => {
    expect(data.mapping).toBeUndefined();
    expect(data.meaning.derived).toBe('MISSING');
    expect(data.meaning.text).toBeUndefined();
    expect(data.concept.derived).toBe('MISSING');
  });
});

describe('explain =VALUE', () => {
  it('carries the enum vocabulary for an enum field', () => {
    const data = run('Role.state=READY');
    expect(data.schema.enumType).toBe('RoleState');
    expect(data.schema.enumValues).toEqual(['READY', 'DELETED']);
    expect(data.value?.name).toBe('READY');
    expect(data.meaning.via).toBe('Role.state=READY');
  });

  it('explains a curated value that carries its own concept', () => {
    const data = run('Session.sessionType=BATCH');
    expect(data.schema.enumType).toBe('SessionType');
    expect(data.value?.derived).toBe('curated');
    expect(data.concept.id).toBe('session-type-batch');
    expect(data.concept.derived).toBe('curated');
  });

  it('reports a value the mapping does not curate as MISSING', () => {
    const data = run('Session.state=NOT_A_STATUS');
    expect(data.value?.derived).toBe('MISSING');
    // The field's own curated pieces still answer.
    expect(data.meaning.via).toBe('Session.state');
  });

  it('refuses =VALUE on a type', () => {
    expect(() => run('Session=RUNNING')).toThrow(CliError);
  });

  it('exits not_found for an unknown name', () => {
    expect(() => run('NoSuchType.field')).toThrowError(
      expect.objectContaining({ code: 'not_found' }),
    );
  });
});

describe('explain --lang', () => {
  const data = run('Agent.status=ALIVE', 'ko');

  it('switches the label and the docs link, never what resolves', () => {
    expect(data.lang).toBe('ko');
    expect(data.label.lang).toBe('ko');
    expect(data.label.label).not.toBe('Status');
    expect(data.label.key).toBe('agent.Status');
    expect(data.docs.lang).toBe('ko');
    expect(data.docs.url).toContain('/ko/admin_menu.html#');
    expect(data.docs.ref).toBe('admin_menu#manage-agent-nodes');
  });
});

describe('explain heuristics', () => {
  it('reads a label from a same-named i18n key when the index cannot', () => {
    const data = run('Agent.schedulable');
    expect(data.label.derived).toBe('heuristic');
    expect(data.label.key).toBe('agent.Schedulable');
  });

  it('matches a terminology concept spelled like the type name', () => {
    const data = run('Domain');
    expect(data.schema.entryKind).toBe('type');
    expect(data.concept.derived).toBe('heuristic');
    expect(data.concept.id).toBe('domain');
    expect(data.concept.via).toBe('Domain');
  });

  it('links a docs section when the label matches a heading outright', () => {
    const data = run('StorageVolume.name');
    expect(data.docs.derived).toBe('heuristic');
    expect(data.docs.score).toBeGreaterThanOrEqual(80);
  });

  it('reports the English page as the docs language when no translation exists', () => {
    const data = run('StorageVolume.name', 'de');
    expect(data.lang).toBe('de');
    expect(data.docs.derived).toBe('heuristic');
    expect(data.docs.lang).toBe('en');
    expect(data.docs.url).toContain('/en/');
  });
});

describe('explain rendering', () => {
  it('prints the derivation of every piece at every verbosity', () => {
    const data = run('Agent.status=ALIVE');
    for (const verbosity of ['dense', 'normal', 'detail'] as const) {
      const text = renderExplain(data, { verbosity });
      expect(text).toContain('curated');
      expect(text.length).toBeGreaterThan(0);
    }
    expect(renderExplain(data, { verbosity: 'detail' })).toContain('MISSING');
  });
});
