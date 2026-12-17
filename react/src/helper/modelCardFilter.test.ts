import {
  ADMIN_MODEL_CARD_FILTER_KEYS,
  MODEL_STORE_FILTER_KEYS,
  sanitizeModelCardFilter,
} from './modelCardFilter';

describe('sanitizeModelCardFilter', () => {
  it('drops the storageHost key', () => {
    expect(
      sanitizeModelCardFilter(
        { name: { iContains: 'a' }, storageHost: { equals: 'x' } },
        ADMIN_MODEL_CARD_FILTER_KEYS,
      ),
    ).toEqual({ name: { iContains: 'a' } });
  });

  it('uppercases the access level and drops values the enum lacks', () => {
    expect(
      sanitizeModelCardFilter(
        { accessLevel: { equals: 'public' } },
        ADMIN_MODEL_CARD_FILTER_KEYS,
      ),
    ).toEqual({ accessLevel: { equals: 'PUBLIC' } });
    expect(
      sanitizeModelCardFilter(
        { accessLevel: { equals: 'secret' } },
        ADMIN_MODEL_CARD_FILTER_KEYS,
      ),
    ).toBeUndefined();
  });

  it('keeps only name on the model store', () => {
    expect(
      sanitizeModelCardFilter(
        { AND: [{ name: { equals: 'a' } }, { title: { equals: 'b' } }] },
        MODEL_STORE_FILTER_KEYS,
      ),
    ).toEqual({ AND: [{ name: { equals: 'a' } }] });
  });
});
