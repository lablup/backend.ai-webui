/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { expectRowLabelEdit } from '../../__test__/entityLabelRowEdit';
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { BAIAdminUserV2TableTestQuery } from '../__generated__/BAIAdminUserV2TableTestQuery.graphql';
import { BAIAdminUserV2Table } from 'backend.ai-ui';
import { graphql, useLazyLoadQuery } from 'react-relay';

const UserHarness = () => {
  const data = useLazyLoadQuery<BAIAdminUserV2TableTestQuery>(
    graphql`
      query BAIAdminUserV2TableTestQuery {
        adminUsers {
          items {
            ...BAIAdminUserV2TableFragment
          }
        }
      }
    `,
    {},
  );
  return <BAIAdminUserV2Table usersFrgmt={data.adminUsers?.items ?? []} />;
};

describe('BAIAdminUserV2Table labels', () => {
  it('reads them with the list and reloads only the edited row', async () => {
    await expectRowLabelEdit({
      table: <UserHarness />,
      typeName: 'User',
      pageTypeName: 'UserPage',
    });
  });
});
