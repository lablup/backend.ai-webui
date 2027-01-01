/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * The server runs a preset's `queryTemplate` as written, so the label filters and
 * the grouping a screen needs are written into the PromQL here.
 */
export interface LabelMatcher {
  key: string;
  value: string;
  /** Regular-expression match instead of equality. */
  isRegex?: boolean;
}

const IDENTIFIER = /[a-zA-Z_:][a-zA-Z0-9_:]*/y;

/** The index after the string literal that opens at `start`. */
const skipString = (query: string, start: number): number => {
  const quote = query[start];
  for (let i = start + 1; i < query.length; i++) {
    if (query[i] === '\\' && quote !== '`') i++;
    else if (query[i] === quote) return i + 1;
  }
  return query.length;
};

/** The index of the bracket that closes the one at `start`, or -1. */
const closingIndex = (query: string, start: number): number => {
  const open = query[start];
  const close = open === '(' ? ')' : '}';
  let depth = 0;
  for (let i = start; i < query.length; i++) {
    const char = query[i];
    if (char === '"' || char === "'" || char === '`') {
      i = skipString(query, i) - 1;
    } else if (char === open) {
      depth++;
    } else if (char === close && --depth === 0) {
      return i;
    }
  }
  return -1;
};

const matcherText = ({ key, value, isRegex }: LabelMatcher) =>
  `${key}${isRegex ? '=~' : '='}${JSON.stringify(value)}`;

/** A selector that names its metric by `__name__`, which the helper cannot narrow. */
const NAME_MATCHER = /(?:^|,)\s*__name__\s*[=!]/;

/**
 * Adds the matchers to every series selector of `metricName`. `null` when there are
 * matchers to add and the query has a selector by `__name__` or none of `metricName`.
 */
export const addLabelMatchers = (
  query: string,
  metricName: string,
  matchers: ReadonlyArray<LabelMatcher>,
): string | null => {
  if (matchers.length === 0) return query;
  const added = matchers.map(matcherText).join(',');
  let result = '';
  let copied = 0;
  for (let i = 0; i < query.length;) {
    const char = query[i];
    if (char === '"' || char === "'" || char === '`') {
      i = skipString(query, i);
      continue;
    }
    if (char === '{') {
      const end = closingIndex(query, i);
      if (NAME_MATCHER.test(query.slice(i + 1, end))) return null;
      i = end < 0 ? query.length : end + 1;
      continue;
    }
    IDENTIFIER.lastIndex = i;
    const name = IDENTIFIER.exec(query)?.[0];
    if (!name) {
      i++;
      continue;
    }
    i += name.length;
    if (name !== metricName) continue;
    const brace = i + query.slice(i).search(/\S|$/);
    const end = query[brace] === '{' ? closingIndex(query, brace) : -1;
    if (end >= 0) {
      const inner = query.slice(brace + 1, end).replace(/,\s*$/, '');
      result += `${query.slice(copied, brace)}{${inner.trim() ? `${inner},` : ''}${added}}`;
      copied = i = end + 1;
    } else {
      result += `${query.slice(copied, i)}{${added}}`;
      copied = i;
    }
  }
  return copied > 0 ? result + query.slice(copied) : null;
};

const AGGREGATION = /^\s*(?:sum|avg|min|max|count)\b\s*/i;
const GROUPING = /^\s*(by|without)\s*\(([^)]*)\)\s*/i;

/**
 * The query grouped by `labels`, when it is one `sum`, `avg`, `min`, `max` or `count` over an
 * expression: a `by` clause is added when it has none. `null` when the labels cannot be kept.
 */
export const groupByLabels = (
  query: string,
  labels: ReadonlyArray<string>,
): string | null => {
  const operator = AGGREGATION.exec(query)?.[0];
  if (!operator) return null;
  let rest = query.slice(operator.length);
  const leading = GROUPING.exec(rest);
  if (leading) rest = rest.slice(leading[0].length);
  if (!rest.startsWith('(')) return null;
  const end = closingIndex(rest, 0);
  if (end < 0) return null;
  const tail = rest.slice(end + 1).trim();
  const trailing = tail ? GROUPING.exec(tail) : null;
  if (tail && trailing?.[0].length !== tail.length) return null;
  const grouping = leading ?? trailing;
  if (!grouping) {
    return `${operator.trim()} by (${labels.join(',')}) ${rest.trim()}`;
  }
  const kept = grouping[2].split(',').map((label) => label.trim());
  return grouping[1].toLowerCase() === 'by' &&
    labels.every((label) => kept.includes(label))
    ? query
    : null;
};

/** Replaces the preset's time window in the query's range selectors. */
export const replaceTimeWindow = (
  query: string,
  presetWindow: string | null | undefined,
  timeWindow: string,
): string =>
  presetWindow
    ? query.replaceAll(`[${presetWindow}]`, `[${timeWindow}]`)
    : query;

/** The metric store is absent or does not answer. */
export const isMetricStoreError = (code: string | undefined): boolean =>
  /^metric-store_read_(unavailable|bad-gateway)$/.test(code ?? '');

/** The query's series averaged into one. */
export const averageSeries = (query: string): string => `avg(${query})`;
