import { sanitizeDeploymentOrder } from './AdminDeployment';
import { availableDeploymentSorterKeys } from 'backend.ai-ui';

describe('sanitizeDeploymentOrder', () => {
  it('keeps a known sorter, in either direction', () => {
    expect(sanitizeDeploymentOrder('name')).toBe('name');
    expect(sanitizeDeploymentOrder('-createdAt')).toBe('-createdAt');
    expect(sanitizeDeploymentOrder('state')).toBe('state');
  });

  it('drops a sorter the v2 order input has no key for', () => {
    expect(sanitizeDeploymentOrder('project')).toBeNull();
    expect(sanitizeDeploymentOrder('-domain')).toBeNull();
  });

  it('drops an order naming no sorter at all', () => {
    expect(sanitizeDeploymentOrder('terminatedAt')).toBeNull();
    expect(sanitizeDeploymentOrder('nonsense')).toBeNull();
  });

  it('normalizes an absent order to null', () => {
    expect(sanitizeDeploymentOrder(null)).toBeNull();
    expect(sanitizeDeploymentOrder(undefined)).toBeNull();
    expect(sanitizeDeploymentOrder('')).toBeNull();
  });

  it('keeps every sorter the table advertises', () => {
    for (const key of availableDeploymentSorterKeys) {
      expect(sanitizeDeploymentOrder(key)).toBe(key);
      expect(sanitizeDeploymentOrder(`-${key}`)).toBe(`-${key}`);
    }
  });
});
