/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { jsonValuesOfReply } from './assistantActions';
import {
  describePanelSources,
  inputOfDraft,
  filterOfConditions,
  panelDraftOf,
  sanitizeConditions,
  type PanelSourceSpec,
} from './panelFromRequest';

const session: PanelSourceSpec = {
  key: 'session',
  label: 'Sessions',
  panelTypes: ['resourceTable', 'resourceCount', 'resourceChart'],
  filter: {
    kind: 'graphql',
    properties: [
      { key: 'name', propertyLabel: 'Name', type: 'string' },
      {
        key: 'state',
        propertyLabel: 'Status',
        type: 'enum',
        strictSelection: true,
        options: [
          { label: 'RUNNING', value: 'RUNNING' },
          { label: 'PENDING', value: 'PENDING' },
        ],
      },
      { key: 'clusterSize', propertyLabel: 'Cluster size', type: 'number' },
      { key: 'entityId', propertyLabel: 'Session ID', type: 'uuid' },
    ],
  },
  groupings: [{ key: 'state', label: 'Status' }],
};

const vfolder: PanelSourceSpec = {
  key: 'vfolder',
  label: 'Folders',
  panelTypes: ['resourceTable', 'resourceCount', 'resourceChart'],
  filter: {
    kind: 'graphql',
    properties: [
      { key: 'name', propertyLabel: 'Name', type: 'string' },
      {
        key: 'usageMode',
        propertyLabel: 'Usage mode',
        type: 'enum',
        strictSelection: true,
        options: [
          { label: 'General', value: 'GENERAL' },
          { label: 'Model', value: 'MODEL' },
        ],
      },
    ],
  },
  groupings: [{ key: 'usageMode', label: 'Usage mode' }],
};

describe('sanitizeConditions', () => {
  it('keeps listed properties, offered operators and allowed values', () => {
    expect(
      sanitizeConditions(
        [
          { property: 'state', operator: 'equals', value: 'RUNNING' },
          { property: 'state', operator: 'equals', value: 'ACTIVE' },
          { property: 'state', operator: 'iContains', value: 'RUN' },
          { property: 'unknown', operator: 'equals', value: 'x' },
          { property: 'name', operator: 'iContains', value: 'train' },
          { property: 'clusterSize', operator: 'greaterThan', value: 2 },
          { property: 'entityId', operator: 'equals', value: '<uuid>' },
          { property: 'name', operator: 'iContains', value: '<name>' },
          'name iContains x',
        ],
        session,
      ),
    ).toEqual([
      { property: 'state', operator: 'equals', value: 'RUNNING' },
      { property: 'name', operator: 'iContains', value: 'train' },
      { property: 'clusterSize', operator: 'greaterThan', value: '2' },
    ]);
  });
});

describe('filterOfConditions', () => {
  it('builds a GraphQL filter for the session source', () => {
    expect(
      filterOfConditions(session, [
        { property: 'state', operator: 'equals', value: 'RUNNING' },
        { property: 'name', operator: 'iContains', value: 'train' },
      ]),
    ).toEqual({
      AND: [{ state: { equals: 'RUNNING' } }, { name: { iContains: 'train' } }],
    });
  });

  it('builds a GraphQL filter', () => {
    expect(
      filterOfConditions(vfolder, [
        { property: 'usageMode', operator: 'equals', value: 'MODEL' },
      ]),
    ).toEqual({ usageMode: { equals: 'MODEL' } });
  });

  it('is undefined without conditions', () => {
    expect(filterOfConditions(session, [])).toBeUndefined();
  });
});

const parsePanelReply = (
  text: string,
  sources: ReadonlyArray<PanelSourceSpec>,
) => panelDraftOf(jsonValuesOfReply(text)[0], sources);

describe('reading a panel from a reply', () => {
  it('reads the panel a reply describes', () => {
    expect(
      parsePanelReply(
        '```json\n{"resourceType":"session","panelType":"resourceTable","title":"Running","conditions":[{"property":"state","operator":"equals","value":"RUNNING"}]}\n```',
        [session, vfolder],
      ),
    ).toEqual({
      resourceType: 'session',
      panelType: 'resourceTable',
      title: 'Running',
      filter: { state: { equals: 'RUNNING' } },
    });
  });

  it('keeps chart settings only on a chart and drops unknown values', () => {
    expect(
      parsePanelReply(
        '{"resourceType":"vfolder","panelType":"resourceChart","chartType":"donut","groupBy":"usageMode","range":"yesterday"}',
        [session, vfolder],
      ),
    ).toEqual({
      resourceType: 'vfolder',
      panelType: 'resourceChart',
      filter: undefined,
      chartType: 'donut',
      groupBy: 'usageMode',
      range: undefined,
    });
  });

  it('falls back to a table and rejects an unknown source', () => {
    expect(
      parsePanelReply('{"resourceType":"session","panelType":"map"}', [session])
        ?.panelType,
    ).toBe('resourceTable');
    expect(parsePanelReply('{"resourceType":"users"}', [session])).toBeNull();
    expect(parsePanelReply('no json here', [session])).toBeNull();
  });
});

describe('describePanelSources', () => {
  it('lists properties with their operators and values', () => {
    const text = describePanelSources([session, vfolder]);
    expect(text).toContain(
      '- state (Status, enum); operators: equals notEquals in notIn; values: RUNNING PENDING',
    );
    expect(text).toContain('- session (Sessions); panel types:');
  });
});

describe('inputOfDraft', () => {
  it('keeps chart settings on a chart only', () => {
    expect(
      inputOfDraft({ resourceType: 'session', panelType: 'resourceTable' }),
    ).toMatchObject({ panelType: 'resourceTable', chart: null, filter: null });
    expect(
      inputOfDraft({
        resourceType: 'session',
        panelType: 'resourceChart',
        chartType: 'line',
        range: 'now-7d',
      }),
    ).toMatchObject({ chart: { type: 'line' }, range: 'now-7d' });
  });
});
