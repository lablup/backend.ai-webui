/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { validateTextAgainstSchema } from './schemaValidator';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string' },
    port: { type: 'integer' },
  },
};

describe('validateTextAgainstSchema', () => {
  it('returns no issue for text that matches the schema', async () => {
    expect(
      await validateTextAgainstSchema('name: a\nport: 80\n', 'yaml', schema),
    ).toEqual([]);
    expect(
      await validateTextAgainstSchema(
        'name = "a"\nport = 80\n',
        'toml',
        schema,
      ),
    ).toEqual([]);
    expect(
      await validateTextAgainstSchema('{"name":"a"}', 'json', schema),
    ).toEqual([]);
  });

  it('reports a schema violation with the line of its top-level key', async () => {
    expect(
      await validateTextAgainstSchema('name: a\nport: http\n', 'yaml', schema),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 2 }]);
    expect(
      await validateTextAgainstSchema(
        'name = "a"\nport = "x"\n',
        'toml',
        schema,
      ),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 2 }]);
    expect(
      await validateTextAgainstSchema(
        '{\n  "name": "a",\n  "port": "x"\n}',
        'json',
        schema,
      ),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 3 }]);
  });

  it('reports a missing required key against the root', async () => {
    expect(
      await validateTextAgainstSchema('port: 80\n', 'yaml', schema),
    ).toEqual([
      {
        kind: 'schema',
        message: "root: must have required property 'name'",
        line: undefined,
      },
    ]);
  });

  it('reports text that does not parse as one syntax issue', async () => {
    const [yamlIssue, ...yamlRest] = await validateTextAgainstSchema(
      'name: [a\n',
      'yaml',
      schema,
    );
    expect(yamlRest).toEqual([]);
    expect(yamlIssue).toMatchObject({
      kind: 'syntax',
      line: expect.any(Number),
    });

    const [tomlIssue] = await validateTextAgainstSchema(
      'name = \n',
      'toml',
      schema,
    );
    expect(tomlIssue).toMatchObject({ kind: 'syntax', line: 1 });

    const [jsonIssue] = await validateTextAgainstSchema('{', 'json', schema);
    expect(jsonIssue.kind).toBe('syntax');
  });

  it('checks a draft-07 schema too', async () => {
    const draft07 = {
      $schema: 'http://json-schema.org/draft-07/schema#',
      type: 'object',
      properties: { schemaVersion: { const: 2 } },
    };
    expect(
      await validateTextAgainstSchema('{"schemaVersion":1}', 'json', draft07),
    ).toHaveLength(1);
  });
});
