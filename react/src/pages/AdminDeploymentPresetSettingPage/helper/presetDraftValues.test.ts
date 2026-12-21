/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  clearPresetDraftValues,
  readPresetDraftValues,
  restoreCustomArgValues,
  writePresetDraftValues,
} from './presetDraftValues';

describe('preset draft values', () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it('returns null when nothing is stored', () => {
    expect(readPresetDraftValues()).toBeNull();
  });

  it('reads back what was written, and nothing after a clear', () => {
    const values = {
      environ: { HF_TOKEN: 'hf_secret' },
      runtimeParams: { 'preset-1': '4096' },
      customArgs: [{ name: '--api-key', value: 'sk-1' }],
    };
    writePresetDraftValues(values);
    expect(readPresetDraftValues()).toEqual(values);

    clearPresetDraftValues();
    expect(readPresetDraftValues()).toBeNull();
  });

  it('drops anything that is not a string value', () => {
    sessionStorage.setItem(
      'backendaiwebui.adminDeploymentPresetDraft',
      JSON.stringify({
        environ: { A: 'a', B: 1 },
        runtimeParams: ['x'],
        customArgs: [{ name: '--a', value: '1' }, { name: '--b' }, null],
      }),
    );
    expect(readPresetDraftValues()).toEqual({
      environ: { A: 'a' },
      runtimeParams: {},
      customArgs: [{ name: '--a', value: '1' }],
    });
  });

  it('returns null for a stored value that is not JSON', () => {
    sessionStorage.setItem('backendaiwebui.adminDeploymentPresetDraft', '{');
    expect(readPresetDraftValues()).toBeNull();
  });
});

describe('restoreCustomArgValues', () => {
  it('gives a repeated name its values in order', () => {
    expect(
      restoreCustomArgValues(
        ['--middleware', '--seed', '--middleware'],
        [
          { name: '--middleware', value: 'a' },
          { name: '--middleware', value: 'b' },
          { name: '--seed', value: '1' },
        ],
      ),
    ).toEqual([
      { name: '--middleware', value: 'a' },
      { name: '--seed', value: '1' },
      { name: '--middleware', value: 'b' },
    ]);
  });

  it('prefers an earlier source, even when its value is empty', () => {
    expect(
      restoreCustomArgValues(
        ['--x', '--y', '--z'],
        [{ name: '--x', value: '' }],
        [
          { name: '--x', value: 'old' },
          { name: '--y', value: 'from-source' },
        ],
      ),
    ).toEqual([
      { name: '--x', value: '' },
      { name: '--y', value: 'from-source' },
      { name: '--z', value: '' },
    ]);
  });
});
