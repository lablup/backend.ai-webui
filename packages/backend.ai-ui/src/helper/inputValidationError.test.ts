import {
  getInputValidationErrors,
  parseInputFieldPath,
} from './inputValidationError';

const validationError = {
  message: 'invalid input',
  extensions: {
    code: 'request_validate_bad-request',
    errors: [
      { field: 'name', rule: 'max', param: '64' },
      { field: 'parts[1].label', rule: 'required' },
    ],
  },
};

describe('getInputValidationErrors', () => {
  it('reads the errors of a Relay no-data error', () => {
    expect(
      getInputValidationErrors({ source: { errors: [validationError] } }),
    ).toEqual([
      { field: 'name', rule: 'max', param: '64' },
      { field: 'parts[1].label', rule: 'required' },
    ]);
  });

  it('reads the errors of a Backend.AI client error', () => {
    expect(
      getInputValidationErrors({
        isError: true,
        statusCode: 400,
        response: { errors: [validationError] },
      }),
    ).toHaveLength(2);
  });

  it('reads a GraphQL response body and a list of GraphQL errors', () => {
    expect(
      getInputValidationErrors({ errors: [validationError] }),
    ).toHaveLength(2);
    expect(getInputValidationErrors([validationError])).toHaveLength(2);
  });

  it('returns nothing for an error without input validation errors', () => {
    expect(getInputValidationErrors(undefined)).toEqual([]);
    expect(getInputValidationErrors(new Error('boom'))).toEqual([]);
    expect(
      getInputValidationErrors({
        source: {
          errors: [
            { message: 'no', extensions: { code: 'domain_read_not-found' } },
          ],
        },
      }),
    ).toEqual([]);
  });

  it('skips entries that are not field errors', () => {
    expect(
      getInputValidationErrors([
        { extensions: { errors: [{ field: 'name' }, 'bad', null] } },
      ]),
    ).toEqual([]);
  });
});

describe('parseInputFieldPath', () => {
  it('splits names and list indexes', () => {
    expect(parseInputFieldPath('name')).toEqual(['name']);
    expect(parseInputFieldPath('parts[1].label')).toEqual([
      'parts',
      1,
      'label',
    ]);
    expect(parseInputFieldPath('[0].name')).toEqual([0, 'name']);
    expect(parseInputFieldPath('a.b[2][3]')).toEqual(['a', 'b', 2, 3]);
  });
});
