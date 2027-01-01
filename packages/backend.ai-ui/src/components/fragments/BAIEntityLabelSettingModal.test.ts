import { PARTIAL_BULK_ITEM_LIMIT } from '../../helper/usePartialBulkFailures';
import {
  chunkChangesByTarget,
  planEntityLabelChanges,
} from './BAIEntityLabelSettingModal';

const target = { entityId: 'a', name: 'folder-a' };
const current = [
  { fieldId: 'l1', key: 'env', value: 'prod' },
  { fieldId: 'l2', key: 'team', value: 'infra' },
];

describe('planEntityLabelChanges', () => {
  it('edit: upserts new and changed keys only', () => {
    const changes = planEntityLabelChanges({
      mode: 'edit',
      targets: [target],
      baselineLabels: current,
      currentLabels: current,
      rows: [
        { key: 'env', value: 'prod' },
        { key: 'team', value: 'ml' },
        { key: 'tier', value: 'gold' },
      ],
    });
    expect(changes.map((c) => [c.kind, c.key, c.value])).toEqual([
      ['upsert', 'team', 'ml'],
      ['upsert', 'tier', 'gold'],
    ]);
  });

  it('edit: purges removed keys by label id', () => {
    const changes = planEntityLabelChanges({
      mode: 'edit',
      targets: [target],
      baselineLabels: current,
      currentLabels: current,
      rows: [{ key: 'env', value: 'prod' }],
    });
    expect(changes).toEqual([
      {
        kind: 'purge',
        target,
        key: 'team',
        value: 'infra',
        labelId: 'l2',
      },
    ]);
  });

  it('edit: does not purge a label that is already gone', () => {
    expect(
      planEntityLabelChanges({
        mode: 'edit',
        targets: [target],
        baselineLabels: current,
        currentLabels: [current[0]],
        rows: [{ key: 'env', value: 'prod' }],
      }),
    ).toEqual([]);
  });

  it('edit: no change sends nothing', () => {
    expect(
      planEntityLabelChanges({
        mode: 'edit',
        targets: [target],
        baselineLabels: current,
        currentLabels: current,
        rows: [
          { key: 'env', value: 'prod' },
          { key: 'team', value: 'infra' },
        ],
      }),
    ).toEqual([]);
  });

  it('add: upserts every row on every target and purges nothing', () => {
    const changes = planEntityLabelChanges({
      mode: 'add',
      targets: [target, { entityId: 'b' }],
      baselineLabels: current,
      currentLabels: current,
      rows: [
        { key: 'env', value: 'dev' },
        { key: 'tier', value: 'gold' },
      ],
    });
    expect(changes.map((c) => [c.kind, c.target.entityId, c.key])).toEqual([
      ['upsert', 'a', 'env'],
      ['upsert', 'a', 'tier'],
      ['upsert', 'b', 'env'],
      ['upsert', 'b', 'tier'],
    ]);
  });
});

describe('chunkChangesByTarget', () => {
  const changesOf = (targetCount: number, perTarget: number) =>
    Array.from({ length: targetCount }, (_, i) =>
      Array.from({ length: perTarget }, (_, j) => ({
        target: { entityId: `t${i}` },
        key: `k${j}`,
      })),
    ).flat();

  it('keeps one request when within the limit', () => {
    expect(
      chunkChangesByTarget(changesOf(2, 3), PARTIAL_BULK_ITEM_LIMIT),
    ).toHaveLength(1);
  });

  it('splits 102 changes (34 targets x 3 labels) without splitting a target', () => {
    const chunks = chunkChangesByTarget(
      changesOf(34, 3),
      PARTIAL_BULK_ITEM_LIMIT,
    );
    expect(chunks.map((chunk) => chunk.length)).toEqual([99, 3]);
    chunks.forEach((chunk) => {
      expect(chunk.length).toBeLessThanOrEqual(PARTIAL_BULK_ITEM_LIMIT);
    });
    const flat = chunks.flat();
    expect(flat).toHaveLength(102);
    chunks.forEach((chunk) => {
      const ids = new Set(chunk.map((c) => c.target.entityId));
      ids.forEach((id) => {
        expect(flat.filter((c) => c.target.entityId === id)).toHaveLength(
          chunk.filter((c) => c.target.entityId === id).length,
        );
      });
    });
  });

  it('splits a single target above the limit', () => {
    const chunks = chunkChangesByTarget(
      changesOf(1, 101),
      PARTIAL_BULK_ITEM_LIMIT,
    );
    expect(chunks.map((chunk) => chunk.length)).toEqual([100, 1]);
  });
});
