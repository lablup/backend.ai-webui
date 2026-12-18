import {
  BAIArtifactRevisionTableArtifactRevisionFragment$data,
  BAIArtifactRevisionTableArtifactRevisionFragment$key,
} from '../../__generated__/BAIArtifactRevisionTableArtifactRevisionFragment.graphql';
import { BAIArtifactRevisionTableLatestRevisionFragment$key } from '../../__generated__/BAIArtifactRevisionTableLatestRevisionFragment.graphql';
import { convertToDecimalUnit, filterOutEmpty } from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIFlex from '../BAIFlex';
import BAIText from '../BAIText';
import { BAIColumnType, BAITable, BAITableProps } from '../Table';
import BAIArtifactStatusBadge from './BAIArtifactStatusBadge';
import { Badge } from '@lablup/ui-common/Badge';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

dayjs.extend(relativeTime);

export type ArtifactRevision = NonNullable<
  NonNullable<BAIArtifactRevisionTableArtifactRevisionFragment$data>[number]
>;

// Each key snake_cases + uppercases into an `ArtifactRevisionOrderField` value, so the
// caller can hand the emitted order string straight to `convertToOrderBy`.
export const availableArtifactRevisionSorterKeys = [
  'version',
  'status',
  'size',
  'updatedAt',
] as const;
export const availableArtifactRevisionSorterValues = [
  ...availableArtifactRevisionSorterKeys,
  ...availableArtifactRevisionSorterKeys.map((key) => `-${key}` as const),
] as const;
const isEnableSorter = (key: string) => {
  return _.includes(availableArtifactRevisionSorterKeys, key);
};

export interface BAIArtifactRevisionTableProps extends Omit<
  BAITableProps<ArtifactRevision>,
  'dataSource' | 'columns' | 'rowKey' | 'onChangeOrder'
> {
  artifactRevisionFrgmt: BAIArtifactRevisionTableArtifactRevisionFragment$key;
  latestRevisionFrgmt:
    BAIArtifactRevisionTableLatestRevisionFragment$key | null | undefined;
  customizeColumns?: (
    baseColumns: BAIColumnType<ArtifactRevision>[],
  ) => BAIColumnType<ArtifactRevision>[];
  disableSorter?: boolean;
  onChangeOrder?: (
    order: (typeof availableArtifactRevisionSorterValues)[number] | null,
  ) => void;
}

const BAIArtifactRevisionTable = ({
  artifactRevisionFrgmt,
  latestRevisionFrgmt,
  customizeColumns,
  disableSorter,
  onChangeOrder,
  ...tableProps
}: BAIArtifactRevisionTableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const artifactRevision =
    useFragment<BAIArtifactRevisionTableArtifactRevisionFragment$key>(
      graphql`
        fragment BAIArtifactRevisionTableArtifactRevisionFragment on ArtifactRevision
        @relay(plural: true) {
          id
          version
          size
          status
          updatedAt
          ...BAIArtifactStatusBadgeFragment
          ...BAIArtifactRevisionDownloadButtonFragment
          ...BAIArtifactRevisionDeleteButtonFragment
        }
      `,
      artifactRevisionFrgmt,
    );
  const latestRevision =
    useFragment<BAIArtifactRevisionTableLatestRevisionFragment$key>(
      graphql`
        fragment BAIArtifactRevisionTableLatestRevisionFragment on ArtifactRevision {
          id
        }
      `,
      latestRevisionFrgmt,
    );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<ArtifactRevision>>([
      {
        title: t('comp:BAIArtifactRevisionTable.Version'),
        dataIndex: 'version',
        key: 'version',
        sorter: isEnableSorter('version'),
        render: (version: string, record: ArtifactRevision) => (
          <div>
            <BAIFlex align="center" gap={'xs'}>
              <BAIText monospace strong>
                {version}
              </BAIText>
              {latestRevision && latestRevision.id === record.id && (
                <Badge variant="info" label="Latest" />
              )}
              {record.status === 'PULLED' && (
                <Badge variant="neutral" label={record.status} />
              )}
            </BAIFlex>
          </div>
        ),
      },
      {
        title: t('comp:BAIArtifactRevisionTable.Status'),
        dataIndex: 'status',
        key: 'status',
        sorter: isEnableSorter('status'),
        render: (_value: string, record: ArtifactRevision) => {
          return <BAIArtifactStatusBadge artifactRevisionFrgmt={record} />;
        },
      },
      {
        title: t('comp:BAIArtifactRevisionTable.Size'),
        dataIndex: 'size',
        key: 'size',
        sorter: isEnableSorter('size'),
        render: (size: number) => {
          if (!size) return <BAIText monospace>N/A</BAIText>;
          return (
            <BAIText monospace>
              {convertToDecimalUnit(size, 'auto')?.displayValue}
            </BAIText>
          );
        },
      },
      {
        title: t('comp:BAIArtifactTable.Updated'),
        dataIndex: 'updatedAt',
        key: 'updatedAt',
        sorter: isEnableSorter('updatedAt'),
        render: (updated_at: string) =>
          updated_at ? (
            <BAIText type="secondary" title={dayjs(updated_at).toString()}>
              {dayjs(updated_at).fromNow()}
            </BAIText>
          ) : (
            'N/A'
          ),
      },
    ]),
    (column) => (disableSorter ? _.omit(column, 'sorter') : column),
  );

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable<ArtifactRevision>
      // Restores the pre-migration pairing. The percentage column widths that
      // used to sit alongside it are gone: BAITable keeps only NUMERIC widths
      // in x mode, so they were inert. Use numbers if proportions are wanted.
      scroll={{ x: 'max-content' }}
      rowKey={(record) => record.id}
      resizable
      columns={allColumns}
      dataSource={artifactRevision}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableArtifactRevisionSorterValues)[number]) ||
            null,
        );
      }}
      {...tableProps}
    ></BAITable>
  );
};

export default BAIArtifactRevisionTable;
