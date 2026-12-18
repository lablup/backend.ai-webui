/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  fetchJsonSchema,
  validateTextAgainstSchema,
  validateTextSyntax,
} from './schemaValidator';
import Ajv2020 from 'ajv/dist/2020';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string' },
    port: { type: 'integer' },
  },
};

describe('validateTextSyntax', () => {
  it('returns no issue for text that parses, whatever its fields', async () => {
    expect(await validateTextSyntax('image: a\nextra: 1\n', 'yaml')).toEqual(
      [],
    );
    expect(
      await validateTextSyntax('[custom.environment]\nimage = "a"\n', 'toml'),
    ).toEqual([]);
  });

  it('reports text that does not parse as one syntax issue', async () => {
    const [yamlIssue, ...yamlRest] = await validateTextSyntax(
      'image: [a\n',
      'yaml',
    );
    expect(yamlRest).toEqual([]);
    expect(yamlIssue).toMatchObject({
      kind: 'syntax',
      line: expect.any(Number),
    });
    expect(await validateTextSyntax('image = \n', 'toml')).toEqual([
      expect.objectContaining({ kind: 'syntax', line: 1 }),
    ]);
  });
});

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

  it('gives every issue under one top-level key the line of that key', async () => {
    const listSchema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: { ports: { type: 'array', items: { type: 'integer' } } },
    };
    expect(
      await validateTextAgainstSchema(
        'name: a\nports:\n  - x\n  - y\n',
        'yaml',
        listSchema,
      ),
    ).toEqual([
      { kind: 'schema', message: 'ports.0: must be integer', line: 2 },
      { kind: 'schema', message: 'ports.1: must be integer', line: 2 },
    ]);
  });

  it('compiles a schema once, however often a text is checked against it', async () => {
    const compile = vi.spyOn(Ajv2020.prototype, 'compile');
    const onceSchema = { ...schema };
    await validateTextAgainstSchema('name: a\n', 'yaml', onceSchema);
    await validateTextAgainstSchema('name: b\n', 'yaml', onceSchema);
    await validateTextAgainstSchema('port: 1\n', 'yaml', onceSchema);
    expect(compile).toHaveBeenCalledTimes(1);
    compile.mockRestore();
  });
});

describe('fetchJsonSchema', () => {
  const response = (body: object, ok = true) => ({
    ok,
    status: ok ? 200 : 503,
    statusText: ok ? 'OK' : 'Service Unavailable',
    json: async () => body,
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches a URL once and resolves every call to the same schema', async () => {
    const fetchMock = vi.fn(async () => response(schema));
    vi.stubGlobal('fetch', fetchMock);
    const first = await fetchJsonSchema('/resources/once.schema.json');
    const second = await fetchJsonSchema('/resources/once.schema.json');
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('tries again after a fetch that failed', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response({}, false))
      .mockResolvedValueOnce(response(schema));
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      fetchJsonSchema('/resources/retry.schema.json'),
    ).rejects.toThrow('503');
    await expect(
      fetchJsonSchema('/resources/retry.schema.json'),
    ).resolves.toEqual(schema);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fails a fetch that stalls for 10 s, and tries again after it', async () => {
    vi.useFakeTimers();
    try {
      const fetchMock = vi
        .fn()
        .mockImplementationOnce(
          (_url: string, { signal }: { signal: AbortSignal }) =>
            new Promise((_resolve, reject) => {
              signal.addEventListener('abort', () => reject(signal.reason));
            }),
        )
        .mockResolvedValueOnce(response(schema));
      vi.stubGlobal('fetch', fetchMock);
      const stalled = fetchJsonSchema('/resources/stalled.schema.json');
      const outcome = stalled.then(
        () => 'resolved',
        (error: Error) => error.message,
      );
      let isSettled = false;
      void outcome.finally(() => {
        isSettled = true;
      });
      await vi.advanceTimersByTimeAsync(9_999);
      expect(isSettled).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(await outcome).toMatch('Timed out');
      await expect(
        fetchJsonSchema('/resources/stalled.schema.json'),
      ).resolves.toEqual(schema);
    } finally {
      vi.useRealTimers();
    }
  });
});
