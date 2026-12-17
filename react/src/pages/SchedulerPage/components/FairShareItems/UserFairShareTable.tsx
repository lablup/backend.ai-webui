/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  UserFairShareTableFragment$data,
  UserFairShareTableFragment$key,
} from '../../../../__generated__/UserFairShareTableFragment.graphql';
import { Divider } from '@lablup/ui-common/Divider';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIColumnsType,
  BAIFlex,
  BAINameActionCell,
  BAIQuestionIconWithTooltip,
  BAIResourceNumberWithIcon,
  BAITable,
  BAITableProps,
  BAIText,
  toFixedFloorWithoutTrailingZeros,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type UserFairShare = NonNullable<
  UserFairShareTableFragment$data[number]
>;

export const userFairShareOrderFields = [
  'fairShareFactor',
  'createdAt',
] as const;
const isEnableSorter = (key: string) => {
  return _.includes(userFairShareOrderFields, key);
};

interface UserFairShareTableProps extends BAITableProps<UserFairShare> {
  userFairShareNodeFragment: UserFairShareTableFragment$key | null;
  selectedRows: Array<UserFairShare>;
  onRowSelect: (
    selectedRowKeys: React.Key[],
    currentPageItems: readonly UserFairShare[],
  ) => void;
  onOpenWeightSetting?: (row: UserFairShare) => void;
}

const UserFairShareTable: React.FC<UserFairShareTableProps> = ({
  userFairShareNodeFragment,
  selectedRows,
  onRowSelect,
  onOpenWeightSetting,
  ...tableProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const userFairShares = useFragment(
    graphql`
      fragment UserFairShareTableFragment on UserFairShare
      @relay(plural: true) {
        id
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
        user {
          username
          email
        }
        ...FairShareWeightSettingModal_UserFragment
        ...UsageBucketModal_UserFragment
      }
    `,
    userFairShareNodeFragment,
  );

  const columns: BAIColumnsType<UserFairShare> = [
    {
      title: t('fairShare.Email'),
      key: 'email',
      fixed: 'left',
      dataIndex: ['user', 'email'],
      render: (_text, record) => (
        <BAINameActionCell
          title={record?.user?.email}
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
      title: t('fairShare.Name'),
      key: 'username',
      fixed: 'left',
      dataIndex: ['user', 'username'],
      render: (_text, record) => record?.user?.username,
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
          <BAIText>
            {_.isNil(weight)
              ? '-'
              : toFixedFloorWithoutTrailingZeros(weight, 1)}
          </BAIText>
          <BAIText
            type="secondary"
            style={{ fontSize: token('--font-size-sm') }}
          >
            {_.isNil(record.weight) ? `(${t('fairShare.UsingDefault')})` : ''}
          </BAIText>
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
                {index > 0 && (
                  <Divider orientation="vertical" style={{ margin: 0 }} />
                )}
                <BAIResourceNumberWithIcon
                  type={entry.slotName}
                  value={toFixedFloorWithoutTrailingZeros(entry.quantity, 2)}
                  extra={
                    <BAIText type="secondary">
                      / {t('fairShare.DayUnit')}
                    </BAIText>
                  }
                />
              </BAIFlex>
            ))}
          </BAIFlex>
        );
      },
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
        dataSource={userFairShares || []}
        columns={columns}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => {
            onRowSelect(selectedRowKeys, userFairShares || []);
          },
          selectedRowKeys: _.map(selectedRows, (row) => row.id),
        }}
      />
    </>
  );
};

export default UserFairShareTable;
