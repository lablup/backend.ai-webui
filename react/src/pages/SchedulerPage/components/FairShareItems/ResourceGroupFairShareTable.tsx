/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ResourceGroupFairShareTableFragment$data,
  ResourceGroupFairShareTableFragment$key,
} from '../../../../__generated__/ResourceGroupFairShareTableFragment.graphql';
import { useResourceSlotsDetails } from '../../../../hooks/backendai';
import ResourceGroupFairShareSettingModal from './ResourceGroupFairShareSettingModal';
import { Divider } from '@lablup/ui-common/Divider';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBadge,
  BAIFlex,
  BAINameActionCell,
  BAIQuestionIconWithTooltip,
  BAITable,
  BAITableProps,
  BAIUnmountAfterClose,
  ResourceTypeIcon,
  convertToBinaryUnit,
  formatNumber,
  type BAIColumnsType,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Settings } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

type ResourceGroup = NonNullable<
  ResourceGroupFairShareTableFragment$data[number]
>;

export const resourceGroupOrderFields = ['name', 'createdAt'] as const;
const isEnableSorter = (key: string) => {
  return _.includes(resourceGroupOrderFields, key);
};

interface ResourceGroupFairShareTableProps extends BAITableProps<ResourceGroup> {
  resourceGroupNodeFragment: ResourceGroupFairShareTableFragment$key | null;
  onClickGroup?: (resourceGroupId: string) => void;
}

const ResourceGroupFairShareTable: React.FC<
  ResourceGroupFairShareTableProps
> = ({ resourceGroupNodeFragment, onClickGroup, ...tableProps }) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const { mergedResourceSlots } = useResourceSlotsDetails();

  const [selectedResourceGroup, setSelectedResourceGroup] =
    useState<ResourceGroup | null>(null);

  const resourceGroups = useFragment(
    graphql`
      fragment ResourceGroupFairShareTableFragment on ResourceGroup
      @relay(plural: true) {
        id
        entityId
        name
        isActive
        createdAt
        schedulingProfile {
          id
          name
          fairShare {
            halfLifeDays
            lookbackDays
            defaultWeight
            resourceWeights {
              slotName
              weight
            }
          }
        }
        resourceInfo {
          capacity {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
        ...ResourceGroupFairShareSettingModalFragment
      }
    `,
    resourceGroupNodeFragment,
  );

  const columns: BAIColumnsType<ResourceGroup> = [
    {
      title: t('fairShare.Name'),
      key: 'name',
      fixed: 'left',
      dataIndex: 'name',
      sorter: isEnableSorter('name'),
      render: (name, record) => (
        <BAINameActionCell
          title={name}
          onTitleClick={() => onClickGroup?.(record.entityId)}
          showActions="always"
          actions={[
            {
              key: 'settings',
              title: t('button.Settings'),
              icon: <Settings size="1em" />,
              onClick: () => setSelectedResourceGroup(record),
            },
          ]}
        />
      ),
    },
    {
      title: t('fairShare.SchedulingProfile'),
      key: 'schedulingProfile',
      dataIndex: ['schedulingProfile', 'name'],
      render: (name) => name || '-',
    },
    {
      title: t('fairShare.Allocations'),
      key: 'allocations',
      render: (_value, record) => {
        const capacityEntries = record?.resourceInfo?.capacity;
        const usedEntries = record?.resourceInfo?.used;
        return _.isEmpty(capacityEntries) ? (
          '-'
        ) : (
          <BAIFlex>
            {_.map(capacityEntries, ({ slotName, quantity }, index) => {
              const used =
                usedEntries?.find((e) => e.slotName === slotName)?.quantity ??
                '0';
              return (
                <React.Fragment key={slotName}>
                  <BAIFlex justify="between">
                    <BAIFlex gap="xxs">
                      <ResourceTypeIcon
                        key={slotName}
                        type={slotName}
                        tooltipProps={{
                          placement: 'left',
                        }}
                      />
                      <Text>
                        {slotName === 'mem'
                          ? `${formatNumber(convertToBinaryUnit(used, 'g')?.number ?? 0)} / ${formatNumber(convertToBinaryUnit(quantity, 'g')?.number ?? 0)}`
                          : `${formatNumber(used)} / ${formatNumber(quantity)}`}
                      </Text>
                      <Text
                        color="secondary"
                        style={{ fontSize: token('--spacing-2') }}
                      >
                        {mergedResourceSlots?.[slotName]?.display_unit}
                      </Text>
                    </BAIFlex>
                  </BAIFlex>
                  {index !== (capacityEntries?.length ?? 0) - 1 && (
                    <Divider orientation="vertical" />
                  )}
                </React.Fragment>
              );
            })}
          </BAIFlex>
        );
      },
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.ResourceWeights')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.ResourceWeightsDescription')}
          />
        </BAIFlex>
      ),
      key: 'resourceWeights',
      render: (_value, record) => {
        const fairShare = record.schedulingProfile?.fairShare;
        const weights = _.keyBy(fairShare?.resourceWeights, 'slotName');
        // A slot with no weight uses the default weight of the profile.
        const slotNames = _.uniq([
          ..._.map(record.resourceInfo?.capacity, 'slotName'),
          ..._.keys(weights),
        ]);
        return _.isEmpty(slotNames) ? (
          '-'
        ) : (
          <BAIFlex>
            {_.map(slotNames, (slotName, index) => (
              <React.Fragment key={slotName}>
                <BAIFlex gap="xxs">
                  <ResourceTypeIcon
                    type={slotName}
                    tooltipProps={{
                      placement: 'left',
                    }}
                  />
                  {weights[slotName]?.weight ?? fairShare?.defaultWeight}
                  <Text
                    color="secondary"
                    style={{ fontSize: token('--font-size-sm') }}
                  >
                    {weights[slotName]
                      ? ''
                      : `(${t('fairShare.UsingDefault')})`}
                  </Text>
                </BAIFlex>
                {index !== slotNames.length - 1 && (
                  <Divider orientation="vertical" />
                )}
              </React.Fragment>
            ))}
          </BAIFlex>
        );
      },
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.DefaultWeight')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.DefaultWeightDescription')}
          />
        </BAIFlex>
      ),
      key: 'defaultWeight',
      dataIndex: ['schedulingProfile', 'fairShare', 'defaultWeight'],
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.HalfLifeDays')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.HalfLifeDaysDescription')}
          />
        </BAIFlex>
      ),
      key: 'halfLifeDays',
      dataIndex: ['schedulingProfile', 'fairShare', 'halfLifeDays'],
      render: (value) => <BAIFlex>{t('general.Days', { num: value })}</BAIFlex>,
    },
    {
      title: (
        <BAIFlex gap="xxs">
          {t('fairShare.LookbackDays')}
          <BAIQuestionIconWithTooltip
            title={t('fairShare.LookbackDaysDescription')}
          />
        </BAIFlex>
      ),
      key: 'lookbackDays',
      dataIndex: ['schedulingProfile', 'fairShare', 'lookbackDays'],
      render: (value) => <BAIFlex>{t('general.Days', { num: value })}</BAIFlex>,
    },
    {
      title: t('general.Status'),
      key: 'isActive',
      dataIndex: 'isActive',
      render: (isActive: boolean) => (
        <BAIBadge
          color={isActive ? 'success' : 'default'}
          text={isActive ? t('general.Active') : t('general.Inactive')}
        />
      ),
    },
    {
      title: t('general.CreatedAt'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      sortKey: 'createdAt',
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
        dataSource={resourceGroups || []}
        columns={columns}
      />
      <BAIUnmountAfterClose>
        <ResourceGroupFairShareSettingModal
          resourceGroupNodeFrgmt={selectedResourceGroup}
          open={!!selectedResourceGroup}
          onRequestClose={() => {
            setSelectedResourceGroup(null);
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default ResourceGroupFairShareTable;
