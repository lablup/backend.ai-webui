/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { expectRowLabelEdit } from '../../../../__test__/entityLabelRowEdit';
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminDeploymentPresetTableTestQuery } from '../../../__generated__/AdminDeploymentPresetTableTestQuery.graphql';
import AdminDeploymentPresetTable from './AdminDeploymentPresetTable';
import { graphql, useLazyLoadQuery } from 'react-relay';

const PresetHarness = () => {
  const data = useLazyLoadQuery<AdminDeploymentPresetTableTestQuery>(
    graphql`
      query AdminDeploymentPresetTableTestQuery {
        adminDeploymentRevisionPresets {
          items {
            ...AdminDeploymentPresetTableFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <AdminDeploymentPresetTable
      presetsFrgmt={data.adminDeploymentRevisionPresets?.items ?? []}
    />
  );
};

describe('AdminDeploymentPresetTable labels', () => {
  it('reads them with the list and reloads only the edited row', async () => {
    await expectRowLabelEdit({
      table: <PresetHarness />,
      typeName: 'DeploymentRevisionPreset',
      pageTypeName: 'DeploymentRevisionPresetPage',
    });
  });
});
