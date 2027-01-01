import {
  addLabelMatchers,
  averageSeries,
  isMetricStoreError,
  groupByLabels,
  replaceTimeWindow,
} from './metricQuery';

describe('addLabelMatchers', () => {
  const matchers = [
    { key: 'value_type', value: 'pct' },
    { key: 'container_metric_name', value: 'cpu_util|mem', isRegex: true },
  ];
  const added = 'value_type="pct",container_metric_name=~"cpu_util|mem"';

  it('writes a selector for a bare metric name', () => {
    expect(addLabelMatchers('sum(m)', 'm', matchers)).toBe(`sum(m{${added}})`);
  });

  it('keeps the matchers the selector already has, on every selector', () => {
    expect(addLabelMatchers('m{a="}"} / m {} + m_total', 'm', matchers)).toBe(
      `m{a="}",${added}} / m {${added}} + m_total`,
    );
  });

  it('leaves the metric name inside a string alone', () => {
    expect(
      addLabelMatchers('label_replace(m, "l", "m", "a", "")', 'm', [
        matchers[0],
      ]),
    ).toBe('label_replace(m{value_type="pct"}, "l", "m", "a", "")');
  });
});

describe('groupByLabels', () => {
  it.each([
    ['sum(m)', 'sum by (a,b) (m)'],
    ['avg(rate(m[5m]))', 'avg by (a,b) (rate(m[5m]))'],
    ['sum by (b, a) (m)', 'sum by (b, a) (m)'],
    ['sum(m) by (a, b)', 'sum(m) by (a, b)'],
  ])('groups %s', (query, expected) => {
    expect(groupByLabels(query, ['a', 'b'])).toBe(expected);
  });

  it.each([
    'm',
    'sum(m) * 100',
    'sum(m) / sum(n)',
    'sum by (a) (m)',
    'sum without (c) (m)',
  ])('cannot group %s', (query) => {
    expect(groupByLabels(query, ['a', 'b'])).toBeNull();
  });
});

it('averages the series of the whole query into one', () => {
  expect(averageSeries('100 * (1 - avg by (a) (m))')).toBe(
    'avg(100 * (1 - avg by (a) (m)))',
  );
});

it('replaces the preset window in the range selectors only when there is one', () => {
  expect(replaceTimeWindow('rate(m[5m]) + rate(n[1h])', '5m', '30s')).toBe(
    'rate(m[30s]) + rate(n[1h])',
  );
  expect(replaceTimeWindow('rate(m[5m])', null, '30s')).toBe('rate(m[5m])');
});

describe('addLabelMatchers without a selector to narrow', () => {
  const matchers = [{ key: 'value_type', value: 'pct' }];

  it('gives no query for a template that names the metric by __name__', () => {
    expect(addLabelMatchers('sum({__name__="m"})', 'm', matchers)).toBeNull();
    expect(addLabelMatchers('m + {__name__="m"}', 'm', matchers)).toBeNull();
  });

  it('gives no query for a template that does not read the metric', () => {
    expect(addLabelMatchers('sum(other)', 'm', matchers)).toBeNull();
  });

  it('keeps any template when there is nothing to add', () => {
    expect(addLabelMatchers('sum({__name__="m"})', 'm', [])).toBe(
      'sum({__name__="m"})',
    );
  });
});

describe('isMetricStoreError', () => {
  it.each([
    ['metric-store_read_unavailable', true],
    ['metric-store_read_bad-gateway', true],
    ['session-metric_read_bad-request', false],
    ['session_read_forbidden', false],
    [undefined, false],
  ])('reads %s', (code, expected) => {
    expect(isMetricStoreError(code)).toBe(expected);
  });
});
