// The exportable field lists are hand-written beside the sorter keys, so only
// this test stops a new column from silently staying out of the CSV export.
import BAIResourcePolicyV2Table, {
  availableResourcePolicyExportFields,
} from './BAIResourcePolicyV2Table';
import BAIStoragePolicyV2Table, {
  availableStoragePolicyExportFields,
} from './BAIStoragePolicyV2Table';
import type { BAIColumnsType } from './Table/tableTypes';
import { render } from '@testing-library/react';

// The tables only need their column list built, not real rows.
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: () => [],
}));

const columnKeysOf = (
  renderTable: (
    capture: (columns: BAIColumnsType<any>) => BAIColumnsType<any>,
  ) => void,
) => {
  let captured: BAIColumnsType<any> = [];
  renderTable((columns) => {
    captured = columns;
    return columns;
  });
  return captured.map((column) => String(column.key));
};

describe('policy V2 tables expose every column to the CSV export', () => {
  it('resource policy', () => {
    expect(
      columnKeysOf((capture) =>
        render(
          <BAIResourcePolicyV2Table
            resourcePoliciesFrgmt={[]}
            customizeColumns={capture}
          />,
        ),
      ),
    ).toEqual([...availableResourcePolicyExportFields]);
  });

  it('storage policy', () => {
    expect(
      columnKeysOf((capture) =>
        render(
          <BAIStoragePolicyV2Table
            storagePoliciesFrgmt={[]}
            customizeColumns={capture}
          />,
        ),
      ),
    ).toEqual([...availableStoragePolicyExportFields]);
  });
});
