import {
  DEPLOYMENT_NAME_MAX_LENGTH,
  buildDeploymentNameWithSuffix,
} from './deploymentName';

describe('buildDeploymentNameWithSuffix', () => {
  it('appends a short suffix to the base name', () => {
    expect(buildDeploymentNameWithSuffix('llama')).toMatch(
      /^llama-[0-9a-z]{4}$/,
    );
  });

  it('cuts a long base name to fit the length limit', () => {
    const name = buildDeploymentNameWithSuffix('a'.repeat(200));
    expect([...name].length).toBe(DEPLOYMENT_NAME_MAX_LENGTH);
  });

  it('counts characters, not UTF-16 units', () => {
    const name = buildDeploymentNameWithSuffix('가'.repeat(200));
    expect([...name].length).toBe(DEPLOYMENT_NAME_MAX_LENGTH);
  });
});
