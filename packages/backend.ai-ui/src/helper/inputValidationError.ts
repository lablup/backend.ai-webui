/**
 * One input field that broke a rule, from `extensions.errors` of a v2
 * `request_validate_bad-request` error. `field` is the JSON path of the field
 * in the input argument, such as `parts[1].label` or `[0].name`.
 */
export type InputValidationError = {
  field: string;
  rule: string;
  param?: string;
};

export type InputFieldPath = Array<string | number>;

/** A field error in the shape `form.setFields` takes. */
export type FormFieldError = {
  name: InputFieldPath;
  errors: string[];
};

type GraphQLErrorWithExtensions = {
  extensions?: { errors?: unknown } | null;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isInputValidationError = (
  value: unknown,
): value is InputValidationError =>
  isObject(value) &&
  typeof value.field === 'string' &&
  typeof value.rule === 'string';

const errorsOf = (value: unknown): unknown[] | undefined => {
  if (Array.isArray(value)) return value;
  if (isObject(value) && Array.isArray(value.errors)) return value.errors;
  return undefined;
};

/**
 * Collects `extensions.errors` from a failed GraphQL request: a Relay no-data
 * error (`source.errors`), a Backend.AI client error (`response.errors`), a
 * GraphQL response body (`errors`) or a list of GraphQL errors.
 */
export function getInputValidationErrors(
  error: unknown,
): InputValidationError[] {
  const graphQLErrors =
    errorsOf(error) ??
    (isObject(error)
      ? (errorsOf(error.source) ?? errorsOf(error.response))
      : undefined) ??
    [];
  return graphQLErrors.flatMap((entry) => {
    const fields = (entry as GraphQLErrorWithExtensions | null)?.extensions
      ?.errors;
    return Array.isArray(fields) ? fields.filter(isInputValidationError) : [];
  });
}

/** Splits a JSON path such as `parts[1].label` into `['parts', 1, 'label']`. */
export function parseInputFieldPath(path: string): InputFieldPath {
  const segments: InputFieldPath = [];
  const pattern = /([^.[\]]+)|\[(\d+)\]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(path)) !== null) {
    segments.push(match[2] !== undefined ? Number(match[2]) : match[1]);
  }
  return segments;
}
