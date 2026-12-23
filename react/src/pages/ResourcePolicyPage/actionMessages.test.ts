import ko from '../../../../resources/i18n/ko.json';
import { describe, expect, it } from 'vitest';

describe('messages that name their action and target', () => {
  it('says a terminated session was terminated', () => {
    expect(ko.session.SessionTerminated).toBe('세션을 종료했습니다.');
    expect(ko.session.SessionsTerminated).toBe('세션들을 종료했습니다.');
  });

  it('names the storage policy and the deployment preset', () => {
    expect(ko.resourcePolicy.StoragePolicyCreated).toContain('스토리지 정책');
    expect(ko.resourcePolicy.StoragePolicyUpdated).toContain('스토리지 정책');
    expect(ko.adminDeploymentPreset.DeploymentPreset).toBe('배포 프리셋');
  });
});
