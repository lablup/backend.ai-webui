/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { expectRowLabelEdit } from '../../../../__test__/entityLabelRowEdit';
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { RoleNodesTestQuery } from '../../../__generated__/RoleNodesTestQuery.graphql';
import RoleNodes from './RoleNodes';
import { graphql, useLazyLoadQuery } from 'react-relay';

vi.mock('../../../hooks/useHiddenColumnKeysSetting', () => ({
  useHiddenColumnKeysSetting: () => [[], () => {}],
}));

const RoleHarness = () => {
  const data = useLazyLoadQuery<RoleNodesTestQuery>(
    graphql`
      query RoleNodesTestQuery {
        adminRoles {
          items {
            ...RoleNodesFragment
          }
        }
      }
    `,
    {},
  );
  return <RoleNodes rolesFrgmt={data.adminRoles?.items ?? []} />;
};

describe('RoleNodes labels', () => {
  it('reads them with the list and reloads only the edited row', async () => {
    await expectRowLabelEdit({
      table: <RoleHarness />,
      typeName: 'Role',
      pageTypeName: 'RolePage',
    });
  });
});
