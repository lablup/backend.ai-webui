/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { mergeImageResourceLimits } from './imageResourceLimits';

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

  it('takes the larger of the administrator and label values for cpu', () => {
    const label = [{ key: 'ai.backend.resource.min.cpu', value: '4' }];
    expect(
      mergeImageResourceLimits(label, [{ slotName: 'cpu', min: '2' }])[0].min,
    ).toBe('4');
    expect(
      mergeImageResourceLimits(label, [{ slotName: 'cpu', min: '8' }])[0].min,
    ).toBe('8');
  });

  it('takes the larger of the administrator and label values for mem across units', () => {
    const label = [{ key: 'ai.backend.resource.min.mem', value: '1g' }];
    expect(
      mergeImageResourceLimits(label, [
        { slotName: 'mem', min: '536870912' },
      ])[0].min,
    ).toBe('1g');
    expect(
      mergeImageResourceLimits(label, [
        { slotName: 'mem', min: '2147483648' },
      ])[0].min,
    ).toBe('2147483648');
  });

  it('lets the administrator value win for other slots even when smaller', () => {
    expect(
      mergeImageResourceLimits(
        [{ key: 'ai.backend.resource.min.cuda.shares', value: '1' }],
        [{ slotName: 'cuda.shares', min: '0.5' }],
      )[0].min,
    ).toBe('0.5');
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
