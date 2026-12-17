/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  modelDefinitionFromJson,
  parseModelDefinitionYamlPartial,
} from './parseModelDefinitionYaml';

describe('parseModelDefinitionYamlPartial', () => {
  it('should include ONLY the fields the YAML actually defines (no static defaults)', () => {
    const yaml = `
models:
  - name: "model"
    service:
      start_command:
        - python
        - app.py
`;
    const result = parseModelDefinitionYamlPartial(yaml);
    // Only start_command is present → omitted fields must NOT be materialized,
    // so they fall through to the DB baseline in the placeholder merge.
    expect(result).toEqual({ startCommand: 'python app.py' });
    expect(result).not.toHaveProperty('port');
    expect(result).not.toHaveProperty('healthCheckPath');
    expect(result).not.toHaveProperty('modelMountDestination');
    expect(result).not.toHaveProperty('initialDelay');
    expect(result).not.toHaveProperty('maxRetries');
  });

  it('should include fields that are present and omit a non-numeric port', () => {
    const yaml = `
models:
  - name: "model"
    model_path: "/data"
    service:
      start_command: "vllm serve"
      port: not-a-number
      health_check:
        path: /v1/health
`;
    const result = parseModelDefinitionYamlPartial(yaml);
    expect(result).toEqual({
      startCommand: 'vllm serve',
      healthCheckPath: '/v1/health',
      modelMountDestination: '/data',
    });
    // A non-numeric port is dropped (not coerced to 8000) so the DB baseline
    // port survives the merge.
    expect(result).not.toHaveProperty('port');
  });

  it('should return null when start_command is missing', () => {
    const yaml = `
models:
  - name: "model"
    service:
      port: 8080
`;
    expect(parseModelDefinitionYamlPartial(yaml)).toBeNull();
  });
});

describe('modelDefinitionFromJson', () => {
  it('should map a full default model definition', () => {
    const result = modelDefinitionFromJson({
      models: [
        {
          name: 'model',
          model_path: '/models',
          service: {
            start_command: 'vllm serve /models/my-model',
            shell: '/bin/bash',
            port: 8080,
            health_check: {
              path: '/v1/health',
              initial_delay: 30,
              max_retries: 5,
            },
          },
        },
      ],
    });
    expect(result).toEqual({
      startCommand: 'vllm serve /models/my-model',
      port: 8080,
      healthCheckPath: '/v1/health',
      modelMountDestination: '/models',
      initialDelay: 30,
      maxRetries: 5,
    });
  });

  it('should surface the raw command with NO re-quoting (shell operators, quotes)', () => {
    const rawCommand = `sh -c 'python app.py && echo "done"; sleep 1'`;
    const result = modelDefinitionFromJson({
      models: [
        {
          name: 'model',
          model_path: '/models',
          service: { start_command: rawCommand, port: 8000 },
        },
      ],
    });
    expect(result).not.toBeNull();
    // Passed through verbatim: no added escaping / quoting / tokenize round-trip.
    expect(result!.startCommand).toBe(rawCommand);
  });

  it('should preserve && and ; and pipe operators unchanged', () => {
    const rawCommand = 'a && b; c | d';
    const result = modelDefinitionFromJson({
      models: [{ service: { start_command: rawCommand } }],
    });
    expect(result!.startCommand).toBe(rawCommand);
  });

  it('should join a token list with shell quoting', () => {
    const result = modelDefinitionFromJson({
      models: [{ service: { start_command: ['vllm', 'serve', '/models'] } }],
    });
    expect(result!.startCommand).toBe('vllm serve /models');
  });

  it('should omit fields the default does not define (no static defaults)', () => {
    const result = modelDefinitionFromJson({
      models: [{ name: 'model', service: {} }],
    });
    // Service exists but defines no usable fields → empty partial, NOT the
    // legacy static defaults (8000 / /health / /models / 60 / 10). Omitted
    // fields must fall through so placeholders show only values that apply.
    expect(result).toEqual({});
  });

  it('should treat an empty command as undefined, keeping the other fields', () => {
    const result = modelDefinitionFromJson({
      models: [{ service: { start_command: '', port: 8080 } }],
    });
    // An empty string is not a usable hint, so it must not survive as a
    // placeholder — but it must not suppress the fields that are defined.
    expect(result).toEqual({ port: 8080 });
  });

  it('should return null when there is no first model service', () => {
    expect(modelDefinitionFromJson(null)).toBeNull();
    expect(modelDefinitionFromJson(undefined)).toBeNull();
    expect(modelDefinitionFromJson({ models: [] })).toBeNull();
    expect(modelDefinitionFromJson({ models: [{}] })).toBeNull();
  });
});
