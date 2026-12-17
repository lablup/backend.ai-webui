import {
  deleteModelCards,
  type BulkCommit,
  type ModelCardToDelete,
} from './modelCardDelete';

const card = (n: number): ModelCardToDelete => ({
  entityId: `card-${n}`,
  vfolderId: `folder-${n}`,
  name: `name-${n}`,
});
const getErrorMessage = (e: unknown) => (e as Error).message;

describe('deleteModelCards', () => {
  it('purges the cards first, then moves the folders of the purged cards to trash', async () => {
    const calls: string[] = [];
    const purgeCards: BulkCommit = async (ids) => {
      calls.push(`purge:${ids.join(',')}`);
      return {
        succeededIds: ids.filter((id) => id !== 'card-2'),
        failed: [{ id: 'card-2', message: 'busy' }],
      };
    };
    const deleteFolders: BulkCommit = async (ids) => {
      calls.push(`folder:${ids.join(',')}`);
      return { succeededIds: ids, failed: [] };
    };
    const result = await deleteModelCards({
      cards: [card(1), card(2)],
      withFolders: true,
      purgeCards,
      deleteFolders,
      getErrorMessage,
    });
    expect(calls).toEqual(['purge:card-1,card-2', 'folder:folder-1']);
    expect(result.purged.map((c) => c.entityId)).toEqual(['card-1']);
    expect(result.cardFailures).toEqual([
      { key: 'card-2', name: 'name-2', message: 'busy' },
    ]);
    expect(result.folderFailures).toEqual([]);
  });

  it('reports the cards whose folder stayed', async () => {
    const result = await deleteModelCards({
      cards: [card(1)],
      withFolders: true,
      purgeCards: async (ids) => ({ succeededIds: ids, failed: [] }),
      deleteFolders: async (ids) => ({
        succeededIds: [],
        failed: ids.map((id) => ({ id, message: 'mounted' })),
      }),
      getErrorMessage,
    });
    expect(result.purged).toHaveLength(1);
    expect(result.folderFailures).toEqual([
      { key: 'card-1', name: 'name-1', message: 'mounted' },
    ]);
  });

  it('leaves the folders alone without withFolders', async () => {
    const deleteFolders = vi.fn();
    await deleteModelCards({
      cards: [card(1)],
      withFolders: false,
      purgeCards: async (ids) => ({ succeededIds: ids, failed: [] }),
      deleteFolders,
      getErrorMessage,
    });
    expect(deleteFolders).not.toHaveBeenCalled();
  });

  it('sends at most 100 ids per request and counts a rejected request as failed', async () => {
    const cards = Array.from({ length: 250 }, (_v, i) => card(i));
    const sizes: number[] = [];
    const result = await deleteModelCards({
      cards,
      withFolders: false,
      purgeCards: async (ids) => {
        sizes.push(ids.length);
        if (sizes.length === 2) throw new Error('rejected');
        return { succeededIds: ids, failed: [] };
      },
      deleteFolders: async () => ({ succeededIds: [], failed: [] }),
      getErrorMessage,
    });
    expect(sizes).toEqual([100, 100, 50]);
    expect(result.purged).toHaveLength(150);
    expect(result.cardFailures).toHaveLength(100);
    expect(result.cardFailures[0]?.message).toBe('rejected');
  });
});
