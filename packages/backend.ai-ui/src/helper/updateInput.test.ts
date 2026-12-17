import { buildUpdateInput } from './updateInput';

describe('buildUpdateInput', () => {
  it('includes only the fields that changed', () => {
    expect(
      buildUpdateInput(
        { name: 'a', description: 'old', maxSessions: 3 },
        { name: 'a', description: 'new', maxSessions: 3 },
      ),
    ).toEqual({ description: 'new' });
  });

  it('returns an empty input when nothing changed', () => {
    expect(buildUpdateInput({ name: 'a' }, { name: 'a' })).toEqual({});
  });

  it('sends a cleared field as null', () => {
    expect(
      buildUpdateInput<{ description?: string }>(
        { description: 'old' },
        { description: undefined },
      ),
    ).toEqual({ description: null });
  });

  it('treats undefined and null as the same value', () => {
    expect(
      buildUpdateInput<{ description?: string | null }>(
        { description: null },
        { description: undefined },
      ),
    ).toEqual({});
  });

  it('leaves out a field that is not in the form values', () => {
    expect(
      buildUpdateInput<{ name: string; email?: string }>(
        { name: 'a', email: 'a@example.com' },
        { name: 'b' },
      ),
    ).toEqual({ name: 'b' });
  });

  it('compares lists and objects by value', () => {
    expect(
      buildUpdateInput(
        { tags: ['x', 'y'], limits: { cpu: 1 } },
        { tags: ['x', 'y'], limits: { cpu: 2 } },
      ),
    ).toEqual({ limits: { cpu: 2 } });
  });

  it('includes every set field when there are no initial values', () => {
    expect(
      buildUpdateInput<{ name: string; description?: string }>(undefined, {
        name: 'a',
        description: undefined,
      }),
    ).toEqual({ name: 'a' });
  });
});
