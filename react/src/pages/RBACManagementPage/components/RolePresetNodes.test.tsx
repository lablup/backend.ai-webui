/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { expectRowLabelEdit } from '../../../../__test__/entityLabelRowEdit';
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { RolePresetNodesTestQuery } from '../../../__generated__/RolePresetNodesTestQuery.graphql';
import RolePresetNodes from './RolePresetNodes';
import { graphql, useLazyLoadQuery } from 'react-relay';

vi.mock('../../../hooks/useHiddenColumnKeysSetting', () => ({
  useHiddenColumnKeysSetting: () => [[], () => {}],
}));

const RolePresetHarness = () => {
  const data = useLazyLoadQuery<RolePresetNodesTestQuery>(
    graphql`
      query RolePresetNodesTestQuery {
        adminRolePresets {
          items {
            ...RolePresetNodesFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <RolePresetNodes rolePresetsFrgmt={data.adminRolePresets?.items ?? []} />
  );
};

describe('RolePresetNodes labels', () => {
  it('reads them with the list and reloads only the edited row', async () => {
    await expectRowLabelEdit({
      table: <RolePresetHarness />,
      typeName: 'RolePreset',
      pageTypeName: 'RolePresetPage',
    });
  });
});
