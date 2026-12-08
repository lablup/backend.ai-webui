/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  clearPresetDraftValues,
  readPresetDraftValues,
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
      customArgs: { '--api-key': 'sk-1' },
    };
    writePresetDraftValues(values);
    expect(readPresetDraftValues()).toEqual(values);

    clearPresetDraftValues();
    expect(readPresetDraftValues()).toBeNull();
  });

  it('drops anything that is not a string value', () => {
    sessionStorage.setItem(
      'backendaiwebui.adminDeploymentPresetDraft',
      JSON.stringify({ environ: { A: 'a', B: 1 }, runtimeParams: ['x'] }),
    );
    expect(readPresetDraftValues()).toEqual({
      environ: { A: 'a' },
      runtimeParams: {},
      customArgs: {},
    });
  });

  it('returns null for a stored value that is not JSON', () => {
    sessionStorage.setItem('backendaiwebui.adminDeploymentPresetDraft', '{');
    expect(readPresetDraftValues()).toBeNull();
  });
});
