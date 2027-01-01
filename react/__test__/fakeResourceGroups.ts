/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import * as _ from 'lodash-es';

export interface FakeResourceGroup {
  name: string;
  isDefault?: boolean;
  /** Linked to the domain too, so `usableResourceGroups` returns it. */
  usable: boolean;
}

export const fakeResourceGroupId = (name: string) => `${name}-id`;

/**
 * Mock resolvers: every group is linked to the project, the usable ones to its
 * domain as well.
 */
export const fakeResourceGroupResolvers = (
  groups: ReadonlyArray<FakeResourceGroup>,
) => ({
  // One record for the project, as the server answers.
  Project: () => ({ id: 'project-node-id' }),
  ResourceGroupPage: (context: { name?: string | null; args?: any }) => {
    const filter = context.args?.filter ?? {};
    const matched = _.sortBy(
      groups.filter(
        (group) =>
          (context.name !== 'usableResourceGroups' || group.usable) &&
          (!filter.name?.equals || group.name === filter.name.equals) &&
          (!filter.name?.iContains ||
            group.name.includes(filter.name.iContains)) &&
          (!filter.isDefault || !!group.isDefault),
      ),
      'name',
    );
    return {
      totalCount: matched.length,
      items: _.take(matched, context.args?.limit ?? 10).map((group) => ({
        id: `node-${group.name}`,
        entityId: fakeResourceGroupId(group.name),
        name: group.name,
      })),
    };
  },
});
