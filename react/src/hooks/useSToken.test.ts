/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { readSTokenCookieOnReload } from './useSToken';

const setNavigationType = (type: NavigationTimingType) => {
  vi.stubGlobal('performance', {
    getEntriesByType: () => [{ type } as PerformanceNavigationTiming],
  });
};

describe('readSTokenCookieOnReload', () => {
  beforeEach(() => {
    vi.spyOn(document, 'cookie', 'get').mockReturnValue(
      `other=1; sToken=${encodeURIComponent('a/b=c+d')}; last=2`,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each<NavigationTimingType>(['reload', 'back_forward'])(
    'returns the decoded cookie token on a %s',
    (type) => {
      setNavigationType(type);
      expect(readSTokenCookieOnReload()).toBe('a/b=c+d');
    },
  );

  it('ignores the cookie on a first visit from a link', () => {
    setNavigationType('navigate');
    expect(readSTokenCookieOnReload()).toBeNull();
  });

  it('returns null on a reload when no sToken cookie exists', () => {
    setNavigationType('reload');
    vi.spyOn(document, 'cookie', 'get').mockReturnValue('other=1');
    expect(readSTokenCookieOnReload()).toBeNull();
  });
});
