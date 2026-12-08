// The client library is mocked in react tests, so its slot list is read from source.
import { acceleratorResourceSlotNames } from '../../../packages/backend.ai-client/src/resources/resources';
import { knownAcceleratorResourceSlotNames } from 'backend.ai-ui';
import { describe, expect, it } from 'vitest';

describe('accelerator resource slots', () => {
  it('lets the client library total every slot the UI knows about', () => {
    expect([...acceleratorResourceSlotNames].sort()).toEqual(
      [...knownAcceleratorResourceSlotNames].sort(),
    );
  });
});
