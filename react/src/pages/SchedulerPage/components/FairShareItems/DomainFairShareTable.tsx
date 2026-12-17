/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  DomainFairShareTableFragment$data,
  DomainFairShareTableFragment$key,
} from '../../../../__generated__/DomainFairShareTableFragment.graphql';
import DomainResourceGroupWarningIcon from './DomainResourceGroupWarningIcon';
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

export type DomainFairShare = NonNullable<
  NonNullable<DomainFairShareTableFragment$data[number]>
>;

export const domainFairShareOrderFields = [
  'fairShareFactor',
  'createdAt',
] as const;
const isEnableSorter = (key: string) => {
  return _.includes(domainFairShareOrderFields, key);
};

interface DomainFairShareTableProps extends BAITableProps<DomainFairShare> {
  domainFairShareNodeFragment: DomainFairShareTableFragment$key | null;
  selectedRows: Array<DomainFairShare>;
  onRowSelect: (
    selectedRowKeys: React.Key[],
    currentPageItems: readonly DomainFairShare[],
  ) => void;
  onOpenWeightSetting?: (row: DomainFairShare) => void;
  onClickDomain?: (domainId: string) => void;
}

const DomainFairShareTable: React.FC<DomainFairShareTableProps> = ({
  domainFairShareNodeFragment,
  selectedRows,
  onRowSelect,
  onOpenWeightSetting,
  onClickDomain,
  ...tableProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const domain = useFragment(
    graphql`
      fragment DomainFairShareTableFragment on DomainFairShare
      @relay(plural: true) {
        id
        domainId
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
        domain {
          name
          state
        }

        ...DomainResourceGroupWarningIconFragment
        ...FairShareWeightSettingModal_DomainFragment
        ...UsageBucketModal_DomainFragment
      }
    `,
    domainFairShareNodeFragment,
  );

  const columns: BAIColumnsType<DomainFairShare> = [
    {
      title: t('fairShare.Name'),
      key: 'domainName',
      fixed: 'left',
      dataIndex: ['domain', 'name'],
      render: (_name, record) => (
        <BAINameActionCell
          icon={
            <DomainResourceGroupWarningIcon domainFairShareFrgmt={record} />
          }
          title={record?.domain?.name || '-'}
          onTitleClick={() => onClickDomain?.(record.domainId)}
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
      render: (weight, record) => {
        return (
          <BAIFlex gap="xxs">
            <Text>
              {_.isNil(weight)
                ? '-'
                : toFixedFloorWithoutTrailingZeros(weight, 1)}
            </Text>
            <Text
              color="secondary"
              style={{ fontSize: token('--font-size-sm') }}
            >
              {_.isNil(record.weight) ? `(${t('fairShare.UsingDefault')})` : ''}
            </Text>
          </BAIFlex>
        );
      },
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
      key: 'domainState',
      dataIndex: ['domain', 'state'],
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
      dataIndex: ['updatedAt'],
      render: (date) => (date ? dayjs(date).format('lll') : '-'),
    },
    {
      title: t('general.CreatedAt'),
      key: 'createdAt',
      dataIndex: ['createdAt'],
      sorter: isEnableSorter('createdAt'),
      render: (date) => (date ? dayjs(date).format('lll') : '-'),
    },
  ];

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      rowKey={'id'}
      {...tableProps}
      dataSource={domain || []}
      columns={columns}
      rowSelection={{
        type: 'checkbox',
        onChange: (selectedRowKeys) => {
          onRowSelect(selectedRowKeys, domain || []);
        },
        selectedRowKeys: _.map(selectedRows, 'id'),
      }}
    />
  );
};

export default DomainFairShareTable;
