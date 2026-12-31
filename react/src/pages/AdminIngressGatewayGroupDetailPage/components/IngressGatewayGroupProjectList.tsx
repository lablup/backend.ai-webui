/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGatewayGroupProjectListAllowedDomainQuery } from '../../../__generated__/IngressGatewayGroupProjectListAllowedDomainQuery.graphql';
import type { IngressGatewayGroupProjectListNameQuery } from '../../../__generated__/IngressGatewayGroupProjectListNameQuery.graphql';
import type { IngressGatewayGroupProjectListQuery } from '../../../__generated__/IngressGatewayGroupProjectListQuery.graphql';
import type { IngressGatewayGroupProjectListUnlinkMutation } from '../../../__generated__/IngressGatewayGroupProjectListUnlinkMutation.graphql';
import { App } from '../../../app-shim';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIButton,
  BAIFlex,
  BAIPopconfirm,
  BAITable,
  BAIText,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// The largest page the server gives; a table page has no more ids.
const MAX_IDS = 100;

interface IngressGatewayGroupProjectListProps {
  ingressGatewayGroupId: string;
  /** Changes when the page is read again. */
  fetchKey: string;
  /** A link was removed, so the counts changed. */
  onChangeCount: () => void;
}

const IngressGatewayGroupProjectList: React.FC<
  IngressGatewayGroupProjectListProps
> = ({ ingressGatewayGroupId, fetchKey, onChangeCount }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const page = useBAIOffsetPageStateOnSearchParam({
    pageSize: 10,
    orderFields: [],
  });
  const deferredVariables = useDeferredValue(page.variables);
  const queryOptions = fetchKey
    ? { fetchKey, fetchPolicy: 'network-only' as const }
    : { fetchPolicy: 'store-and-network' as const };

  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGatewayGroupProjectListQuery>(
      graphql`
        query IngressGatewayGroupProjectListQuery(
          $id: UUID!
          $limit: Int!
          $offset: Int!
        ) {
          ingressGatewayGroup(id: $id) {
            projects(limit: $limit, offset: $offset) {
              totalCount
              items {
                projectId
              }
            }
          }
        }
      `,
      {
        id: ingressGatewayGroupId,
        limit: deferredVariables.limit,
        offset: deferredVariables.offset,
      },
      queryOptions,
    );
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: ingressGatewayGroup?.projects.totalCount ?? 0,
    isStale:
      !ingressGatewayGroup ||
      deferredVariables.offset !== page.variables.offset ||
      deferredVariables.limit !== page.variables.limit,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });
  // Deferred, so the table stays while a changed page's ids are looked up.
  const projectIds = useDeferredValue(
    ingressGatewayGroup?.projects.items.map((item) => item.projectId) ?? [],
  );

  // The relation holds only ids.
  const { adminProjects } =
    useLazyLoadQuery<IngressGatewayGroupProjectListNameQuery>(
      graphql`
        query IngressGatewayGroupProjectListNameQuery(
          $ids: [UUID!]!
          $limit: Int!
          $skip: Boolean!
        ) {
          adminProjects(
            filter: {
              entityId: { in: $ids }
              state: { in: [READY, DELETED, PURGING] }
            }
            limit: $limit
          ) @skip(if: $skip) {
            items {
              entityId
              name
              state
              domainId
              domain {
                name
              }
            }
          }
        }
      `,
      {
        ids: projectIds,
        limit: MAX_IDS,
        skip: projectIds.length === 0,
      },
      queryOptions,
    );
  const projectOf = (projectId: string) =>
    adminProjects?.items.find((project) => project.entityId === projectId);
  const domainIds = useDeferredValue(
    _.uniq(adminProjects?.items.map((project) => project.domainId) ?? []),
  );

  // Asked for these domains only: the allowed ones can be more than a page.
  const allowed =
    useLazyLoadQuery<IngressGatewayGroupProjectListAllowedDomainQuery>(
      graphql`
        query IngressGatewayGroupProjectListAllowedDomainQuery(
          $id: UUID!
          $domainIds: [UUID!]!
          $limit: Int!
          $skip: Boolean!
        ) {
          ingressGatewayGroup(id: $id) @skip(if: $skip) {
            domains(filter: { domainId: { in: $domainIds } }, limit: $limit) {
              items {
                domainId
              }
            }
          }
        }
      `,
      {
        id: ingressGatewayGroupId,
        domainIds,
        limit: MAX_IDS,
        skip: domainIds.length === 0,
      },
      queryOptions,
    );
  // `undefined` while unread, which is not the same as not allowed.
  const allowedDomainIds = allowed.ingressGatewayGroup?.domains?.items.map(
    (item) => item.domainId,
  );

  const unlinkProject =
    useMutationWithPromise<IngressGatewayGroupProjectListUnlinkMutation>(
      graphql`
        mutation IngressGatewayGroupProjectListUnlinkMutation(
          $input: ProjectIngressGatewayGroupPairInput!
        ) {
          unlinkProjectIngressGatewayGroup(input: $input) {
            projectId
            ingressGatewayGroupId
          }
        }
      `,
    );

  const unlink = async (projectId: string) => {
    try {
      await unlinkProject({ input: { projectId, ingressGatewayGroupId } });
      message.success(t('ingressGatewayGroup.Unlinked'));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
    // Also after a refusal: the pair may be gone already.
    onChangeCount();
  };

  return (
    <BAITable
      rowKey="projectId"
      scroll={{ x: 'max-content' }}
      dataSource={[...(ingressGatewayGroup?.projects.items ?? [])]}
      columns={[
        {
          key: 'project',
          title: t('general.Project'),
          render: (__, record) =>
            projectOf(record.projectId)?.name ?? record.projectId,
        },
        {
          key: 'domain',
          title: t('credential.Domain'),
          render: (__, record) => {
            const project = projectOf(record.projectId);
            return project?.domain?.name ?? project?.domainId ?? '-';
          },
        },
        {
          key: 'usage',
          title: t('ingressGatewayGroup.Usage'),
          render: (__, record) => {
            const project = projectOf(record.projectId);
            // A domain not asked about yet is not a refused one.
            if (!project || !domainIds.includes(project.domainId)) return '-';
            if (!allowedDomainIds) return '-';
            if (allowedDomainIds.includes(project.domainId)) {
              // The server refuses new sessions and deployments of the others.
              return project.state === 'READY' ? (
                <Token color="teal" label={t('ingressGatewayGroup.Usable')} />
              ) : (
                '-'
              );
            }
            return (
              <BAIFlex direction="column" align="start">
                <Token
                  color="orange"
                  label={t('ingressGatewayGroup.Unusable')}
                />
                <BAIText
                  type="secondary"
                  style={{
                    display: 'block',
                    maxWidth: 320,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {t('ingressGatewayGroup.DomainNotAllowed', {
                    domain: project.domain?.name ?? project.domainId,
                  })}
                </BAIText>
              </BAIFlex>
            );
          },
        },
        {
          key: 'actions',
          title: '',
          render: (__, record) => (
            <BAIFlex justify="end">
              <BAIPopconfirm
                title={t('ingressGatewayGroup.UnlinkTitle', {
                  name: projectOf(record.projectId)?.name ?? record.projectId,
                })}
                description={t('ingressGatewayGroup.UnlinkDescription')}
                okText={t('ingressGatewayGroup.Unlink')}
                cancelText={t('button.Cancel')}
                isDanger
                onConfirm={() => unlink(record.projectId)}
              >
                <BAIButton size="small">
                  {t('ingressGatewayGroup.Unlink')}
                </BAIButton>
              </BAIPopconfirm>
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: ingressGatewayGroup?.projects.totalCount ?? 0,
        onChange: (current, pageSize) =>
          page.setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

export default IngressGatewayGroupProjectList;
