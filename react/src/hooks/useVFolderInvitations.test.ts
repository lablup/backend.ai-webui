/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type RecipientShare,
  toInvitationItems,
} from './useVFolderInvitations';

const share = (overrides: Partial<RecipientShare>): RecipientShare => ({
  entityId: 'share-1',
  status: 'PENDING',
  permissions: ['READ'],
  targetEntityType: 'vfolder',
  targetEntityId: 'vf-1',
  createdAt: '2026-10-19T00:00:00Z',
  sharer: { email: 'admin@example.com' },
  targetEntity: { __typename: 'VFolder', name: 'data' },
  ...overrides,
});

describe('toInvitationItems (#10329)', () => {
  it('keeps only the pending folder shares, newest first', () => {
    const items = toInvitationItems([
      share({ entityId: 'old', createdAt: '2026-10-18T00:00:00Z' }),
      share({ entityId: 'accepted', status: 'ACCEPTED' }),
      share({ entityId: 'session', targetEntityType: 'session' }),
      share({ entityId: 'new', createdAt: '2026-10-20T00:00:00Z' }),
    ]);
    expect(items.map((item) => item.id)).toEqual(['new', 'old']);
    expect(items[0]).toEqual({
      id: 'new',
      vfolderId: 'vf-1',
      vfolderName: 'data',
      sharerEmail: 'admin@example.com',
      permissions: ['READ'],
      createdAt: '2026-10-20T00:00:00Z',
    });
  });

  it('leaves the sharer and the folder name empty when the caller may not read them', () => {
    const [item] = toInvitationItems([
      share({ sharer: null, targetEntity: null }),
    ]);
    expect(item.sharerEmail).toBeNull();
    expect(item.vfolderName).toBeNull();
    expect(item.vfolderId).toBe('vf-1');
  });

  it('names the folder by targetName even when the folder is not readable', () => {
    const [item] = toInvitationItems([
      share({ targetName: 'shared-data', targetEntity: null }),
    ]);
    expect(item.vfolderName).toBe('shared-data');
  });

  it('prefers targetName over the name of the target entity', () => {
    const [item] = toInvitationItems([share({ targetName: 'renamed' })]);
    expect(item.vfolderName).toBe('renamed');
  });

  it('lists a share once when both the user and a project query return it', () => {
    const items = toInvitationItems([
      share({ entityId: 'same' }),
      share({ entityId: 'same' }),
    ]);
    expect(items).toHaveLength(1);
  });

  it("lists the caller's own offer among a project's shares", () => {
    const items = toInvitationItems([
      share({
        entityId: 'own',
        sharer: { email: 'me@example.com' },
      }),
      share({ entityId: 'theirs' }),
    ]);
    expect(items.map((item) => item.id).sort()).toEqual(['own', 'theirs']);
  });

  it('names a project share by the given project names, falling back to its id', () => {
    const items = toInvitationItems(
      [
        share({
          entityId: 'listed',
          recipientEntityType: 'PROJECT',
          recipientEntityId: 'p-1',
        }),
        share({
          entityId: 'unknown',
          recipientEntityType: 'project',
          recipientEntityId: 'p-2',
        }),
        share({ entityId: 'mine', recipientEntityType: 'user' }),
      ],
      { 'p-1': 'research' },
    );
    expect(
      Object.fromEntries(
        items.map((item) => [item.id, item.recipientProjectName]),
      ),
    ).toEqual({ listed: 'research', unknown: 'p-2', mine: undefined });
  });

  it('reads the target entity type regardless of case', () => {
    const items = toInvitationItems([share({ targetEntityType: 'VFOLDER' })]);
    expect(items).toHaveLength(1);
  });
});
