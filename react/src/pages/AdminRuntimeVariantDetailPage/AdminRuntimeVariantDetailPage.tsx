/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminRuntimeVariantDetailPageQuery } from '../../__generated__/AdminRuntimeVariantDetailPageQuery.graphql';
import { ResourceNumbersOfSession } from '../../components/ResourceNumbersOfSession';
import type { ResourceAllocationFormValue } from '../../components/SessionFormItems/ResourceAllocationFormItems';
import { parseModelDefinition } from '../../helper/deploymentRevisionJson';
import { buildPath } from '../../helper/pathBuilder';
import { useWebUINavigate } from '../../hooks';
import { useBAIOffsetPageState } from '../../hooks/reactPaginationQueryOptions';
import { Heading } from '@lablup/ui-common/Heading';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import {
  BAIAlert,
  BAIButton,
  BAICard,
  BAIFlex,
  BAIMetadataList,
  BAIRuntimeVariantPresetSettingModal,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  isValidUUID,
} from 'backend.ai-ui';
import { PlusIcon } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useParams } from 'react-router-dom';

const AdminRuntimeVariantDetailPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const { runtimeVariantId = '' } = useParams<{ runtimeVariantId: string }>();
  const variantId = isValidUUID(runtimeVariantId.toLowerCase())
    ? runtimeVariantId.toLowerCase()
    : null;
  const [isAddingParameter, setIsAddingParameter] = useState(false);

  // The tables are not sortable: the server lists both by rank.
  const parameterPage = useBAIOffsetPageState({
    pageSize: 10,
    orderFields: [],
  });
  const presetPage = useBAIOffsetPageState({ pageSize: 10, orderFields: [] });
  const deferredPaging = useDeferredValue({
    parameterLimit: parameterPage.variables.limit,
    parameterOffset: parameterPage.variables.offset,
    presetLimit: presetPage.variables.limit,
    presetOffset: presetPage.variables.offset,
  });

  const { adminRuntimeVariants } =
    useLazyLoadQuery<AdminRuntimeVariantDetailPageQuery>(
      graphql`
        query AdminRuntimeVariantDetailPageQuery(
          $filter: AdminRuntimeVariantFilter
          $skip: Boolean!
          $parameterLimit: Int!
          $parameterOffset: Int!
          $presetLimit: Int!
          $presetOffset: Int!
        ) {
          adminRuntimeVariants(filter: $filter, limit: 1) @skip(if: $skip) {
            items {
              id
              entityId
              name
              description
              defaultModelDefinition
              presets(limit: $parameterLimit, offset: $parameterOffset) {
                totalCount
                items {
                  id
                  name
                  displayName
                  key
                  defaultValue
                }
              }
              deploymentRevisionPresets(
                limit: $presetLimit
                offset: $presetOffset
              ) {
                totalCount
                items {
                  id
                  name
                  resourceSlots {
                    slotName
                    quantity
                  }
                }
              }
            }
          }
        }
      `,
      {
        filter: { entityId: { equals: variantId } },
        skip: !variantId,
        ...deferredPaging,
      },
      parameterPage.queryOptions,
    );
  const variant = adminRuntimeVariants?.items[0];

  if (!variant) {
    return (
      <BAIAlert
        type="warning"
        showIcon
        title={t('adminRuntimeVariant.NotFound')}
      />
    );
  }

  const service = parseModelDefinition(variant.defaultModelDefinition)[0]
    ?.service;
  const healthCheck = service?.healthCheck;

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex direction="column" align="start" gap="xxs">
        <Heading level={3}>{variant.name}</Heading>
        {variant.description ? (
          <BAIText type="secondary">{variant.description}</BAIText>
        ) : null}
      </BAIFlex>

      <BAICard title={t('adminRuntimeVariant.ExecutionDefinition')}>
        <BAIMetadataList columns="single">
          <MetadataListItem label={t('adminRuntimeVariant.StartCommand')}>
            {service?.command || service?.startCommand?.length ? (
              <BAIText code copyable>
                {service.command || service.startCommand?.join(' ')}
              </BAIText>
            ) : (
              '-'
            )}
          </MetadataListItem>
          <MetadataListItem label={t('adminRuntimeVariant.Port')}>
            {service?.port ?? '-'}
          </MetadataListItem>
          <MetadataListItem label={t('adminRuntimeVariant.HealthCheck')}>
            {/* The server runs no check unless `enable` is true. */}
            {!healthCheck
              ? '-'
              : healthCheck.enable
                ? (healthCheck.path ?? '-')
                : t('adminRuntimeVariant.HealthCheckDisabled')}
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>

      <BAICard
        title={t('adminRuntimeVariant.RuntimeParameters')}
        extra={
          <BAIButton
            icon={<PlusIcon />}
            onClick={() => setIsAddingParameter(true)}
          >
            {t('adminRuntimeVariant.AddParameter')}
          </BAIButton>
        }
      >
        <BAITable
          rowKey="id"
          scroll={{ x: 'max-content' }}
          dataSource={[...variant.presets.items]}
          columns={[
            {
              key: 'name',
              title: t('adminRuntimeVariant.Name'),
              render: (__, record) => record.displayName || record.name,
            },
            {
              key: 'key',
              title: t('adminRuntimeVariant.Key'),
              dataIndex: 'key',
            },
            {
              key: 'defaultValue',
              title: t('adminRuntimeVariant.DefaultValue'),
              dataIndex: 'defaultValue',
              render: (value: string | null) => value ?? '-',
            },
          ]}
          pagination={{
            ...parameterPage.tablePaginationOption,
            total: variant.presets.totalCount,
            onChange: (current, pageSize) =>
              parameterPage.setTablePaginationOption({ current, pageSize }),
          }}
        />
      </BAICard>

      <BAICard
        title={t('adminRuntimeVariant.DeploymentPresets')}
        extra={
          <BAIButton
            type="primary"
            onClick={() =>
              webuiNavigate({
                pathname: buildPath(
                  'admin',
                  'deployments/deployment-presets/new',
                ),
                search: new URLSearchParams({
                  runtimeVariantId: variant.entityId,
                }).toString(),
              })
            }
          >
            {t('adminRuntimeVariant.CreatePresetWithRuntime')}
          </BAIButton>
        }
      >
        <BAITable
          rowKey="id"
          scroll={{ x: 'max-content' }}
          dataSource={[...variant.deploymentRevisionPresets.items]}
          columns={[
            {
              key: 'name',
              title: t('adminRuntimeVariant.Name'),
              dataIndex: 'name',
            },
            {
              key: 'resources',
              title: t('adminRuntimeVariant.Resources'),
              render: (__, record) => (
                <BAIFlex gap="sm" wrap="wrap">
                  <ResourceNumbersOfSession
                    resource={
                      Object.fromEntries(
                        (record.resourceSlots ?? []).map((slot) => [
                          slot.slotName,
                          slot.slotName === 'cpu'
                            ? parseFloat(slot.quantity)
                            : slot.quantity,
                        ]),
                      ) as ResourceAllocationFormValue['resource']
                    }
                  />
                </BAIFlex>
              ),
            },
          ]}
          pagination={{
            ...presetPage.tablePaginationOption,
            total: variant.deploymentRevisionPresets.totalCount,
            onChange: (current, pageSize) =>
              presetPage.setTablePaginationOption({ current, pageSize }),
          }}
        />
      </BAICard>

      <BAIUnmountAfterClose>
        <BAIRuntimeVariantPresetSettingModal
          open={isAddingParameter}
          defaultRuntimeVariantId={variant.entityId}
          onRequestClose={(success) => {
            setIsAddingParameter(false);
            if (success) parameterPage.updateFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AdminRuntimeVariantDetailPage;
