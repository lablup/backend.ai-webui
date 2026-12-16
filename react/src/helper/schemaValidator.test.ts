/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import modelDefinitionValidator from '../../../resources/model-definition.schema.json?validator';
import themeValidator from '../../../resources/theme.schema.json?validator';
import { validateTextAgainstSchema } from './schemaValidator';
import { Ajv } from 'ajv';
import { Ajv2020 } from 'ajv/dist/2020';

const validate = new Ajv2020({ allErrors: true, strict: false }).compile({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string' },
    port: { type: 'integer' },
  },
});

describe('validateTextAgainstSchema', () => {
  it('returns no issue for text that matches the schema', async () => {
    expect(
      await validateTextAgainstSchema('name: a\nport: 80\n', 'yaml', validate),
    ).toEqual([]);
    expect(
      await validateTextAgainstSchema(
        'name = "a"\nport = 80\n',
        'toml',
        validate,
      ),
    ).toEqual([]);
    expect(
      await validateTextAgainstSchema('{"name":"a"}', 'json', validate),
    ).toEqual([]);
  });

  it('reports a schema violation with the line of its top-level key', async () => {
    expect(
      await validateTextAgainstSchema(
        'name: a\nport: http\n',
        'yaml',
        validate,
      ),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 2 }]);
    expect(
      await validateTextAgainstSchema(
        'name = "a"\nport = "x"\n',
        'toml',
        validate,
      ),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 2 }]);
    expect(
      await validateTextAgainstSchema(
        '{\n  "name": "a",\n  "port": "x"\n}',
        'json',
        validate,
      ),
    ).toEqual([{ kind: 'schema', message: 'port: must be integer', line: 3 }]);
  });

  it('reports a missing required key against the root', async () => {
    expect(
      await validateTextAgainstSchema('port: 80\n', 'yaml', validate),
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
      validate,
    );
    expect(yamlRest).toEqual([]);
    expect(yamlIssue).toMatchObject({
      kind: 'syntax',
      line: expect.any(Number),
    });

    const [tomlIssue] = await validateTextAgainstSchema(
      'name = \n',
      'toml',
      validate,
    );
    expect(tomlIssue).toMatchObject({ kind: 'syntax', line: 1 });

    const [jsonIssue] = await validateTextAgainstSchema('{', 'json', validate);
    expect(jsonIssue.kind).toBe('syntax');
  });

  it('checks with a draft-07 validator too', async () => {
    const draft07 = new Ajv({ allErrors: true, strict: false }).compile({
      $schema: 'http://json-schema.org/draft-07/schema#',
      type: 'object',
      properties: { schemaVersion: { const: 2 } },
    });
    expect(
      await validateTextAgainstSchema('{"schemaVersion":1}', 'json', draft07),
    ).toHaveLength(1);
  });
});

describe('build-time schema validators', () => {
  it('validates a model definition without generating code at runtime', async () => {
    const newFunction = vi
      .spyOn(globalThis, 'Function')
      .mockImplementation(() => {
        throw new EvalError('blocked by CSP');
      });
    try {
      expect(
        await validateTextAgainstSchema(
          'models: 1\n',
          'yaml',
          modelDefinitionValidator,
        ),
      ).not.toEqual([]);
      expect(
        await validateTextAgainstSchema(
          '{"schemaVersion":"x"}',
          'json',
          themeValidator,
        ),
      ).not.toEqual([]);
      expect(newFunction).not.toHaveBeenCalled();
    } finally {
      newFunction.mockRestore();
    }
  });
});
