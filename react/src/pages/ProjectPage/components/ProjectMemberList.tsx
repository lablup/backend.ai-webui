/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectMemberListLeaveMutation } from '../../../__generated__/ProjectMemberListLeaveMutation.graphql';
import {
  ProjectMemberListQuery,
  ScopedUserFilter,
  UserOrderBy,
} from '../../../__generated__/ProjectMemberListQuery.graphql';
import { App } from '../../../app-shim';
import { reasonMessage } from '../../../helper/mutationError';
import { useBAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import ProjectMemberAddModal from './ProjectMemberAddModal';
import {
  BAIButton,
  BAIFlex,
  BAIPopconfirm,
  BAITable,
  BAITextInput,
  BAIUnmountAfterClose,
  useBAILogger,
  useDebouncedDeferredValue,
  useMutationWithPromise,
} from 'backend.ai-ui';
import { PlusIcon, SearchIcon, Trash2 } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface ProjectMemberListProps {
  /** Local UUID of the project. */
  projectId: string;
}

const ProjectMemberList = ({ projectId }: ProjectMemberListProps) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [search, setSearch] = useState('');
  const deferredSearch = useDebouncedDeferredValue(search);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageState<ScopedUserFilter, UserOrderBy>({
    pageSize: 10,
    order: 'email',
    orderFields: ['email'],
  });

  const queryVariables = {
    projectId,
    scope: { projectIds: [projectId] },
    limit: variables.limit,
    offset: variables.offset,
    orderBy: variables.orderBy,
    filter: deferredSearch
      ? {
          OR: [
            { email: { iContains: deferredSearch } },
            { fullName: { iContains: deferredSearch } },
            { username: { iContains: deferredSearch } },
          ],
        }
      : null,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { project, scopedUsers } = useLazyLoadQuery<ProjectMemberListQuery>(
    graphql`
      query ProjectMemberListQuery(
        $projectId: UUID!
        $scope: UserScope!
        $filter: ScopedUserFilter
        $orderBy: [UserOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        project(id: $projectId) {
          type
          domainId
        }
        scopedUsers(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          totalCount
          items {
            id
            entityId
            email
            username
            fullName
            role
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const commitLeave = useMutationWithPromise<ProjectMemberListLeaveMutation>(
    graphql`
      mutation ProjectMemberListLeaveMutation(
        $id: UUID!
        $input: LeaveProjectUsersInput!
      ) {
        leaveProjectUsers(id: $id, input: $input) {
          changedUserIds
        }
      }
    `,
  );

  // The server refuses these two, so the actions are off for them.
  const canAdd = !!project && project.type !== 'PERSONAL';
  const canRemove = !!project && project.type !== 'MODEL_STORE';

  const handleRemove = async (userId: string) => {
    try {
      const { leaveProjectUsers } = await commitLeave({
        id: projectId,
        input: { userIds: [userId] },
      });
      if (leaveProjectUsers.changedUserIds.includes(userId)) {
        message.success(t('project.MemberRemoved'));
        // The last row of a page leaves that page empty.
        if (
          scopedUsers.items.length === 1 &&
          tablePaginationOption.current > 1
        ) {
          setTablePaginationOption({
            current: tablePaginationOption.current - 1,
          });
        }
      } else {
        message.warning(t('project.MembersNotChanged', { count: 1 }));
      }
      updateFetchKey();
    } catch (error) {
      logger.error(error);
      message.error(reasonMessage(error));
    }
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAITextInput
        aria-label={t('project.SearchMembers')}
        placeholder={t('project.SearchMembers')}
        startIcon={<SearchIcon size="1em" />}
        hasClear
        value={search}
        onChange={(value) => {
          setSearch(value);
          setTablePaginationOption({ current: 1 });
        }}
      />
      <BAIFlex justify="end">
        <BAIButton
          type="primary"
          icon={<PlusIcon />}
          disabled={!canAdd}
          title={
            project?.type === 'PERSONAL'
              ? t('project.CannotAddToPersonalProject')
              : undefined
          }
          onClick={() => setIsAddOpen(true)}
        >
          {t('project.AddMembers')}
        </BAIButton>
      </BAIFlex>
      <BAITable
        rowKey="id"
        size="small"
        dataSource={[...scopedUsers.items]}
        loading={
          deferredQueryVariables !== queryVariables ||
          search !== deferredSearch ||
          queryOptions.fetchKey !== fetchKey
        }
        pagination={{
          current: tablePaginationOption.current,
          pageSize: tablePaginationOption.pageSize,
          total: scopedUsers.totalCount,
          onChange: (current, pageSize) =>
            setTablePaginationOption({ current, pageSize }),
        }}
        columns={[
          {
            key: 'email',
            title: t('general.E-Mail'),
            dataIndex: 'email',
            width: 300,
          },
          {
            key: 'fullName',
            title: t('credential.Name'),
            render: (_value, record) => record.fullName || record.username,
          },
          {
            key: 'role',
            title: t('credential.Role'),
            dataIndex: 'role',
          },
          {
            key: 'control',
            title: t('general.Control'),
            render: (_value, record) => {
              const removeButton = (
                <BAIButton
                  type="text"
                  size="small"
                  danger
                  icon={<Trash2 size="1em" />}
                  aria-label={t('project.RemoveMember')}
                  title={
                    canRemove
                      ? t('project.RemoveMember')
                      : t('project.CannotRemoveFromModelStoreProject')
                  }
                  disabled={!canRemove}
                />
              );
              // The popover opens from a disabled trigger too.
              return canRemove ? (
                <BAIPopconfirm
                  title={t('project.RemoveMember')}
                  description={t('project.RemoveMemberDescription', {
                    email: record.email,
                  })}
                  okText={t('project.RemoveMember')}
                  isDanger
                  onConfirm={() => handleRemove(record.entityId)}
                >
                  {removeButton}
                </BAIPopconfirm>
              ) : (
                removeButton
              );
            },
          },
        ]}
      />
      <BAIUnmountAfterClose>
        <ProjectMemberAddModal
          open={isAddOpen}
          projectId={projectId}
          domainId={project?.domainId ?? ''}
          onCancel={() => setIsAddOpen(false)}
          onAdded={() => {
            setIsAddOpen(false);
            updateFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default ProjectMemberList;
