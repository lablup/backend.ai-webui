/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { resourcePolicyForUpdate } from './UserSettingModal';
import { buildUpdateInput } from 'backend.ai-ui';
import { describe, expect, it } from 'vitest';

describe('resourcePolicyForUpdate', () => {
  it('keeps the policy a domain admin cannot see, so an update does not clear it', () => {
    const initialPolicyId = 'policy-1';
    const resourcePolicyId = resourcePolicyForUpdate(
      false,
      initialPolicyId,
      undefined,
    );
    const input = buildUpdateInput(
      { fullName: 'A', resourcePolicyId: initialPolicyId },
      { fullName: 'B', resourcePolicyId },
    );
    expect(input).toEqual({ fullName: 'B' });
  });

  it('takes the form value for a superadmin, a cleared policy included', () => {
    expect(resourcePolicyForUpdate(true, 'policy-1', 'policy-2')).toBe(
      'policy-2',
    );
    expect(resourcePolicyForUpdate(true, 'policy-1', undefined)).toBe(
      undefined,
    );
  });
});
