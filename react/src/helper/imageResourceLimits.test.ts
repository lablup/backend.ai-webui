/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { mergeImageResourceLimits, toLimitValue } from './imageResourceLimits';

describe('mergeImageResourceLimits', () => {
  it('reads the minimums from the labels', () => {
    expect(
      mergeImageResourceLimits(
        [
          { key: 'ai.backend.resource.min.cpu', value: '1' },
          { key: 'ai.backend.resource.min.mem', value: '1g' },
          { key: 'ai.backend.features', value: 'private' },
        ],
        [],
      ),
    ).toEqual([
      { slotName: 'cpu', min: '1', max: null },
      { slotName: 'mem', min: '1g', max: null },
    ]);
  });

  it('prefers the value an administrator set and adds its slots', () => {
    expect(
      mergeImageResourceLimits(
        [{ key: 'ai.backend.resource.min.cpu', value: '1' }],
        [
          { slotName: 'cpu', min: '2', max: '8' },
          { slotName: 'cuda.shares', min: '0.5', max: null },
        ],
      ),
    ).toEqual([
      { slotName: 'cpu', min: '2', max: '8' },
      { slotName: 'cuda.shares', min: '0.5', max: null },
    ]);
  });

  it('keeps the label minimum where the administrator set only a maximum', () => {
    expect(
      mergeImageResourceLimits(
        [{ key: 'ai.backend.resource.min.cpu', value: '1' }],
        [{ slotName: 'cpu', min: null, max: '4' }],
      ),
    ).toEqual([{ slotName: 'cpu', min: '1', max: '4' }]);
  });
});

describe('toLimitValue', () => {
  it('sends mem as decimal bytes', () => {
    expect(toLimitValue('mem', '1g')).toBe('1073741824');
  });

  it('leaves other slots as they are', () => {
    expect(toLimitValue('cpu', '2')).toBe('2');
  });
});
