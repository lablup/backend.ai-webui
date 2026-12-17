import {
  getArtifactRevisionProgressPercent,
  getArtifactRevisionStatusLabel,
  getArtifactSource,
  isArtifactRevisionCleanable,
  isArtifactRevisionImportable,
  isArtifactRevisionInTransition,
} from './artifactHelpers';

describe('artifact revision state helpers', () => {
  it.each([
    ['NEEDS_APPROVAL', null, true],
    ['AVAILABLE', null, true],
    ['FAILED', undefined, true],
    ['REJECTED', null, true],
    ['AVAILABLE', 'SCANNED', false],
    ['FAILED', 'AVAILABLE', false],
    ['SCANNED', null, false],
    ['PULLING', null, false],
    ['VERIFYING', null, false],
    ['CLEANING', null, false],
  ])('cleanable(%s, %s) is %s', (state, desiredState, expected) => {
    expect(isArtifactRevisionCleanable({ state, desiredState })).toBe(expected);
  });

  it('allows an import only from SCANNED with no request pending', () => {
    expect(
      isArtifactRevisionImportable({ state: 'SCANNED', desiredState: null }),
    ).toBe(true);
    expect(isArtifactRevisionImportable({ state: 'SCANNED' })).toBe(true);
    expect(
      isArtifactRevisionImportable({
        state: 'SCANNED',
        desiredState: 'AVAILABLE',
      }),
    ).toBe(false);
    expect(
      isArtifactRevisionImportable({ state: 'AVAILABLE', desiredState: null }),
    ).toBe(false);
  });

  it.each([
    [{ state: 'PULLING', desiredState: 'AVAILABLE' }, true],
    [{ state: 'VERIFYING', desiredState: null }, true],
    [{ state: 'CLEANING', desiredState: 'SCANNED' }, true],
    [{ state: 'SCANNED', desiredState: 'AVAILABLE' }, true],
    [{ state: 'AVAILABLE', desiredState: 'SCANNED' }, true],
    [{ state: 'AVAILABLE', desiredState: 'AVAILABLE' }, false],
    [{ state: 'AVAILABLE', desiredState: null }, false],
    [{ state: 'NEEDS_APPROVAL', desiredState: 'AVAILABLE' }, true],
    [{ state: 'FAILED', desiredState: 'SCANNED' }, true],
    [{ state: 'REJECTED', desiredState: 'SCANNED' }, true],
  ])('in transition %j is %s', (revision, expected) => {
    expect(isArtifactRevisionInTransition(revision)).toBe(expected);
  });
});

describe('getArtifactRevisionProgressPercent', () => {
  it('floors the downloaded share', () => {
    expect(
      getArtifactRevisionProgressPercent({
        totalBytes: 1000,
        downloadedBytes: 429,
      }),
    ).toBe(42);
  });

  it('is null without progress or a size', () => {
    expect(getArtifactRevisionProgressPercent(null)).toBeNull();
    expect(
      getArtifactRevisionProgressPercent({ totalBytes: 0, downloadedBytes: 0 }),
    ).toBeNull();
  });

  it('caps at 100', () => {
    expect(
      getArtifactRevisionProgressPercent({
        totalBytes: 10,
        downloadedBytes: 30,
      }),
    ).toBe(100);
  });
});

describe('getArtifactRevisionStatusLabel', () => {
  it('shows the state alone when nothing is requested', () => {
    expect(
      getArtifactRevisionStatusLabel({ state: 'SCANNED', desiredState: null }),
    ).toBe('SCANNED');
  });

  it('adds the percent while pulling and leaves out the import target', () => {
    expect(
      getArtifactRevisionStatusLabel({
        state: 'PULLING',
        desiredState: 'AVAILABLE',
        progress: { totalBytes: 100, downloadedBytes: 42 },
      }),
    ).toBe('PULLING 42%');
  });

  it('shows the target of a request that is not carried out yet', () => {
    expect(
      getArtifactRevisionStatusLabel({
        state: 'CLEANING',
        desiredState: 'SCANNED',
      }),
    ).toBe('CLEANING → SCANNED');
    expect(
      getArtifactRevisionStatusLabel({
        state: 'SCANNED',
        desiredState: 'AVAILABLE',
      }),
    ).toBe('SCANNED → AVAILABLE');
  });
});

describe('getArtifactSource', () => {
  it('prefers the registry type the artifact was found in, without a URL', () => {
    expect(
      getArtifactSource({
        sourceRegistryType: 'huggingface',
        registry: { type: 'reservoir', url: 'https://example.com' },
      }),
    ).toEqual({ name: 'huggingface', url: null });
  });

  it('falls back to the own registry with its URL', () => {
    expect(
      getArtifactSource({
        sourceRegistryType: null,
        registry: { type: 'huggingface', url: 'https://huggingface.co' },
      }),
    ).toEqual({ name: 'huggingface', url: 'https://huggingface.co' });
  });

  it('is empty without either', () => {
    expect(getArtifactSource({})).toEqual({ name: null, url: null });
  });
});
