/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectFairShareOrderField } from '../../../../__generated__/ProjectFairShareStepQuery.graphql';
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
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type ProjectFairShare = NonNullable<
  ProjectFairShareTableFragment$data[number]
>;

const availableProjectFairShareSorterKeys = [
  'fairShareFactor',
  'createdAt',
] as const;
export const projectFairShareOrderFieldMap: Record<
  (typeof availableProjectFairShareSorterKeys)[number],
  ProjectFairShareOrderField
> = {
  fairShareFactor: 'FAIR_SHARE_FACTOR',
  createdAt: 'CREATED_AT',
};
export const availableProjectFairShareSorterValues = [
  ...availableProjectFairShareSorterKeys,
  ...availableProjectFairShareSorterKeys.map((key) => `-${key}` as const),
] as const;
const isEnableSorter = (key: string) => {
  return _.includes(availableProjectFairShareSorterKeys, key);
};

interface ProjectFairShareTableProps extends BAITableProps<ProjectFairShare> {
  projectFairShareNodeFrgmt: ProjectFairShareTableFragment$key | null;
  allowedProjectIds: ReadonlyArray<string> | null | undefined;
  allowedDomainNames: ReadonlyArray<string> | null | undefined;
  selectedRows: Array<ProjectFairShare>;
  onRowSelect: (
    selectedRowKeys: React.Key[],
    currentPageItems: readonly ProjectFairShare[],
  ) => void;
  onOpenWeightSetting?: (row: ProjectFairShare) => void;
  onClickProjectName?: (projectId: string) => void;
}

const ProjectFairShareTable: React.FC<ProjectFairShareTableProps> = ({
  projectFairShareNodeFrgmt,
  allowedProjectIds,
  allowedDomainNames,
  selectedRows,
  onRowSelect,
  onOpenWeightSetting,
  onClickProjectName,
  ...tableProps
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const [queryParams, setQueryParams] = useQueryStates(
    {
      order: parseAsStringLiteral(availableProjectFairShareSorterValues),
    },
    {
      history: 'replace',
    },
  );

  const projectFairShares = useFragment(
    graphql`
      fragment ProjectFairShareTableFragment on ProjectFairShare
      @relay(plural: true) {
        project {
          basicInfo {
            name
          }
          lifecycle {
            isActive
          }
        }
        id
        resourceGroupName
        domainName
        projectId
        spec {
          weight
          usesDefault
        }
        calculationSnapshot {
          fairShareFactor
          averageDailyDecayedUsage {
            entries {
              resourceType
              quantity
            }
          }
        }
        createdAt
        updatedAt
        ...ProjectResourceGroupWarningIconFragment
        ...FairShareWeightSettingModal_ProjectFragment
        ...UsageBucketModal_ProjectFragment
      }
    `,
    projectFairShareNodeFrgmt,
  );

  const columns: BAIColumnsType<ProjectFairShare> = [
    {
      title: t('fairShare.Name'),
      key: 'projectName',
      fixed: 'left',
      dataIndex: 'projectName',
      sortKey: 'projectName',
      sorter: isEnableSorter('projectName'),
      render: (_name, record) => (
        <BAINameActionCell
          icon={
            <ProjectResourceGroupWarningIcon
              projectFairShareFrgmt={record}
              allowedProjectIds={allowedProjectIds}
              allowedDomainNames={allowedDomainNames}
            />
          }
          title={record?.project?.basicInfo?.name}
          onTitleClick={() => onClickProjectName?.(record?.projectId)}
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
      dataIndex: ['spec', 'weight'],
      render: (weight, record) => (
        <BAIFlex gap="xxs">
          <Text>
            {_.isNil(weight)
              ? '-'
              : toFixedFloorWithoutTrailingZeros(weight, 1)}
          </Text>
          <Text color="secondary" style={{ fontSize: token('--font-size-sm') }}>
            {record.spec.usesDefault ? `(${t('fairShare.UsingDefault')})` : ''}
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
      dataIndex: ['calculationSnapshot', 'averageDailyDecayedUsage', 'entries'],
      render: (entries) => {
        const hasData =
          !_.isEmpty(entries) && _.some(entries, (e) => e.quantity > 0);
        return !hasData ? (
          '-'
        ) : (
          <BAIFlex wrap="wrap" gap="sm" align="center">
            {_.map(
              entries,
              (entry: { resourceType: string; quantity: number }, index) => (
                <BAIFlex key={entry.resourceType} gap="sm" align="center">
                  {index > 0 && <Divider orientation="vertical" />}
                  <BAIResourceNumberWithIcon
                    type={entry.resourceType}
                    value={toFixedFloorWithoutTrailingZeros(entry.quantity, 2)}
                    extra={
                      <Text color="secondary">/ {t('fairShare.DayUnit')}</Text>
                    }
                  />
                </BAIFlex>
              ),
            )}
          </BAIFlex>
        );
      },
    },
    {
      title: t('general.Status'),
      key: 'projectIsActive',
      dataIndex: ['project', 'lifecycle', 'isActive'],
      sortKey: 'projectIsActive',
      sorter: isEnableSorter('projectIsActive'),
      render: (isActive: boolean | null | undefined) =>
        _.isNil(isActive) ? (
          '-'
        ) : (
          <BAIBadge
            color={isActive ? 'success' : 'default'}
            text={isActive ? t('general.Active') : t('general.Inactive')}
          />
        ),
    },
    {
      title: t('general.ModifiedAt'),
      key: 'updatedAt',
      dataIndex: 'updatedAt',
      render: (date) => dayjs(date).format('lll'),
    },
    {
      title: t('general.CreatedAt'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      sorter: isEnableSorter('createdAt'),
      render: (date) => dayjs(date).format('lll'),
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
        order={queryParams.order}
        onChangeOrder={(order) => {
          setQueryParams({
            order:
              (order as (typeof availableProjectFairShareSorterValues)[number]) ||
              null,
          });
        }}
      />
    </>
  );
};

export default ProjectFairShareTable;
