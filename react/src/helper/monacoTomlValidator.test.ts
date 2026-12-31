/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import serviceDefinitionSchema from '../../../resources/service-definition.schema.json';
import { createTomlValidator } from './monacoTomlValidator';

// Only the parts of Monaco the validator touches.
const check = async (text: string) => {
  const setModelMarkers = vi.fn();
  const lines = text.split('\n');
  const validator = createTomlValidator(
    {
      MarkerSeverity: { Warning: 4, Error: 8 },
      editor: { setModelMarkers },
    } as never,
    {
      getValue: () => text,
      getLineCount: () => lines.length,
      getLineContent: (line: number) => lines[line - 1],
      getLineMaxColumn: (line: number) => lines[line - 1].length + 1,
      onDidChangeContent: () => ({ dispose: () => {} }),
    } as never,
    serviceDefinitionSchema,
  );
  await vi.waitFor(() => expect(setModelMarkers).toHaveBeenCalled());
  const [, , markers] = setModelMarkers.mock.calls[0];
  validator.dispose();
  return markers.map((marker: { message: string }) => marker.message);
};

// The fields of the manager's `DeploymentConfigInput`.
describe('service-definition.toml check', () => {
  it('accepts the fields the manager reads', async () => {
    expect(
      await check(
        'image = "python:3.12"\narchitecture = "x86_64"\n\n[resource_slots]\ncpu = 1\nmem = "512m"\n\n[resource_opts]\nshmem = "64m"\n\n[environ]\nMODEL = "a"\n',
      ),
    ).toEqual([]);
  });

  it('reports an environ value that is not a string', async () => {
    expect(await check('[environ]\nWORKERS = 4\n')).toEqual([
      'environ.WORKERS: must be string',
    ]);
  });

  it('names a section the manager ignores', async () => {
    expect(await check('[custom.environment]\nimage = "a"\n')).toEqual([
      "root: must NOT have additional properties ('custom')",
    ]);
  });

  it('reports image without architecture once', async () => {
    expect(await check('image = "a"\n')).toEqual([
      "root: must have required property 'architecture'",
    ]);
  });
});
