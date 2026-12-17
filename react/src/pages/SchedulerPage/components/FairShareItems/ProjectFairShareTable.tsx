/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ProjectFairShareTableFragment$data,
  ProjectFairShareTableFragment$key,
} from '../../../../__generated__/ProjectFairShareTableFragment.graphql';
import ProjectResourceGroupWarningIcon from './ProjectResourceGroupWarningIcon';
import { Divider } from '@lablup/ui-common/Divider';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBadge,
  BAIColumnsType,
  BAIFlex,
  BAINameActionCell,
  BAIQuestionIconWithTooltip,
  BAIResourceNumberWithIcon,
  BAITable,
  BAITableProps,
  toFixedFloorWithoutTrailingZeros,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type ProjectFairShare = NonNullable<
  ProjectFairShareTableFragment$data[number]
>;

export const projectFairShareOrderFields = [
  'fairShareFactor',
  'createdAt',
] as const;
const isEnableSorter = (key: string) => {
  return _.includes(projectFairShareOrderFields, key);
};

interface ProjectFairShareTableProps extends BAITableProps<ProjectFairShare> {
  projectFairShareNodeFragment: ProjectFairShareTableFragment$key | null;
  selectedRows: Array<ProjectFairShare>;
  onRowSelect: (
    selectedRowKeys: React.Key[],
    currentPageItems: readonly ProjectFairShare[],
  ) => void;
  onOpenWeightSetting?: (row: ProjectFairShare) => void;
  onClickProject?: (projectId: string) => void;
}

const ProjectFairShareTable: React.FC<ProjectFairShareTableProps> = ({
  projectFairShareNodeFragment,
  selectedRows,
  onRowSelect,
  onOpenWeightSetting,
  onClickProject,
  ...tableProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const projectFairShares = useFragment(
    graphql`
      fragment ProjectFairShareTableFragment on ProjectFairShare
      @relay(plural: true) {
        id
        projectId
        weight
        effectiveWeight
        calculationSnapshot {
          fairShareFactor
          averageDailyDecayedUsage {
            slotName
            quantity
          }
        }
        createdAt
        updatedAt
        project {
          name
          state
        }
        ...ProjectResourceGroupWarningIconFragment
        ...FairShareWeightSettingModal_ProjectFragment
        ...UsageBucketModal_ProjectFragment
      }
    `,
    projectFairShareNodeFragment,
  );

  const columns: BAIColumnsType<ProjectFairShare> = [
    {
      title: t('fairShare.Name'),
      key: 'projectName',
      fixed: 'left',
      dataIndex: ['project', 'name'],
      render: (_name, record) => (
        <BAINameActionCell
          icon={
            <ProjectResourceGroupWarningIcon projectFairShareFrgmt={record} />
          }
          title={record?.project?.name}
          onTitleClick={() => onClickProject?.(record.projectId)}
          showActions="always"
          actions={[
            {
              key: 'settings',
              title: t('button.Settings'),
              icon: <Settings size="1em" />,
              onClick: () => {
                onOpenWeightSetting?.(record);
              },
            },
          ]}
        />
      ),
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.Weight')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.WeightDescription')}
          />
        </BAIFlex>
      ),
      key: 'weight',
      dataIndex: 'effectiveWeight',
      render: (weight, record) => (
        <BAIFlex gap="xxs">
          <Text>
            {_.isNil(weight)
              ? '-'
              : toFixedFloorWithoutTrailingZeros(weight, 1)}
          </Text>
          <Text color="secondary" style={{ fontSize: token('--font-size-sm') }}>
            {_.isNil(record.weight) ? `(${t('fairShare.UsingDefault')})` : ''}
          </Text>
        </BAIFlex>
      ),
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.FairShareFactor')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.FairShareFactorDescription')}
          />
        </BAIFlex>
      ),
      key: 'fairShareFactor',
      dataIndex: ['calculationSnapshot', 'fairShareFactor'],
      sortKey: 'fairShareFactor',
      sorter: isEnableSorter('fairShareFactor'),
      render: (fairShareFactor) =>
        fairShareFactor !== null && fairShareFactor !== undefined
          ? toFixedFloorWithoutTrailingZeros(fairShareFactor, 2)
          : '-',
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.AllocationAverage')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.AllocationAverageDescription')}
          />
        </BAIFlex>
      ),
      key: 'totalUsage',
      dataIndex: ['calculationSnapshot', 'averageDailyDecayedUsage'],
      render: (entries) => {
        const hasData =
          !_.isEmpty(entries) &&
          _.some(entries, (e) => parseFloat(e.quantity) > 0);
        return !hasData ? (
          '-'
        ) : (
          <BAIFlex wrap="wrap" gap="sm" align="center">
            {_.map(entries, (entry, index) => (
              <BAIFlex key={entry.slotName} gap="sm" align="center">
                {index > 0 && <Divider orientation="vertical" />}
                <BAIResourceNumberWithIcon
                  type={entry.slotName}
                  value={toFixedFloorWithoutTrailingZeros(entry.quantity, 2)}
                  extra={
                    <Text color="secondary">/ {t('fairShare.DayUnit')}</Text>
                  }
                />
              </BAIFlex>
            ))}
          </BAIFlex>
        );
      },
    },
    {
      title: t('general.Status'),
      key: 'projectState',
      dataIndex: ['project', 'state'],
      render: (state: string | null | undefined) =>
        _.isNil(state) ? (
          '-'
        ) : (
          <BAIBadge
            color={state === 'READY' ? 'success' : 'default'}
            text={
              state === 'READY' ? t('general.Active') : t('general.Inactive')
            }
          />
        ),
    },
    {
      title: t('general.ModifiedAt'),
      key: 'updatedAt',
      dataIndex: 'updatedAt',
      render: (date) => (date ? dayjs(date).format('lll') : '-'),
    },
    {
      title: t('general.CreatedAt'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      sorter: isEnableSorter('createdAt'),
      render: (date) => (date ? dayjs(date).format('lll') : '-'),
    },
  ];

  return (
    <>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey={'id'}
        {...tableProps}
        dataSource={projectFairShares || []}
        columns={columns}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => {
            onRowSelect(selectedRowKeys, projectFairShares || []);
          },
          selectedRowKeys: _.map(selectedRows, (row) => row.id),
        }}
      />
    </>
  );
};

export default ProjectFairShareTable;
