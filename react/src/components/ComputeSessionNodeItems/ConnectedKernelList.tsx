/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ConnectedKernelListFragment$data,
  ConnectedKernelListFragment$key,
} from '../../__generated__/ConnectedKernelListFragment.graphql';
import { ContainerLogModalFragment$key } from '../../__generated__/ContainerLogModalFragment.graphql';
import { isNotYetAllocatedSession } from '../../helper/sessionResourceGridData';
import ContainerLogModal from './ContainerLogModalLazy';
import { Badge } from '@lablup/ui-common/Badge';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  badgeVariantForStatus,
  filterOutEmpty,
  filterOutNullAndUndefined,
  BAITable,
  BAIUnmountAfterClose,
  BAIFlex,
  BAIId,
  type BAIColumnType,
  BAIText,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ScrollTextIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

type Kernel = NonNullable<ConnectedKernelListFragment$data[number]>;

interface ConnectedKernelListProps {
  kernelsFrgmt: ConnectedKernelListFragment$key;
  sessionFrgmtForLogModal: ContainerLogModalFragment$key;
  // fetchKey?: string;
  // get the project id of the session for <= v24.12.0.
  // projectId?: string | null;
}

const ConnectedKernelList: React.FC<ConnectedKernelListProps> = ({
  kernelsFrgmt,
  sessionFrgmtForLogModal,
}) => {
  const { t } = useTranslation();
  const [kernelIdForLogModal, setKernelIdForLogModal] = useState<string>();

  const kernelNodes = useFragment(
    graphql`
      fragment ConnectedKernelListFragment on Kernel @relay(plural: true) {
        id
        fieldId
        clusterHostname
        clusterIdx
        clusterRole
        state
        containerId
        agent {
          entityId
          name
        }
      }
    `,
    kernelsFrgmt,
  );

  // `agent` is null for a viewer without read permission on agents.
  const hasAgent = _.some(kernelNodes, (kernel) => !!kernel?.agent);

  const columns = filterOutEmpty<BAIColumnType<Kernel>>([
    {
      title: t('kernel.Hostname'),
      dataIndex: 'clusterHostname',
      render: (hostname, record) => {
        return (
          <BAIFlex gap="xxs">
            <Text>{hostname}</Text>
            <IconButton
              variant="ghost"
              size="sm"
              icon={<ScrollTextIcon />}
              isDisabled={isNotYetAllocatedSession(record.state)}
              label={t('session.SeeContainerLogs')}
              tooltip={t('session.SeeContainerLogs')}
              onClick={() => {
                setKernelIdForLogModal(record.fieldId);
              }}
            />
          </BAIFlex>
        );
      },
    },
    {
      title: t('kernel.Status'),
      dataIndex: 'state',
      render: (state) => (
        <Badge variant={badgeVariantForStatus('kernel', state)} label={state} />
      ),
    },
    hasAgent && {
      title: t('kernel.AgentId'),
      dataIndex: ['agent', 'name'],
      render: (__, record) =>
        record.agent ? <BAIText copyable>{record.agent.name}</BAIText> : '-',
    },
    {
      title: t('kernel.KernelId'),
      fixed: 'left',
      dataIndex: 'fieldId',
      render: (fieldId) => <BAIId uuid={fieldId} />,
    },
    {
      title: t('kernel.ContainerId'),
      dataIndex: 'containerId',
      render: (id) => (_.isEmpty(id) ? '-' : <BAIId uuid={id} />),
    },
  ]);

  const sortedKernels = useMemo(() => {
    return _.orderBy(filterOutNullAndUndefined(kernelNodes), [
      'clusterRole',
      'clusterIdx',
    ] as Array<keyof Kernel>);
  }, [kernelNodes]);
  return (
    <>
      <BAITable
        scroll={{ x: 'max-content' }}
        bordered
        // loading={isPendingFilter}
        rowKey="id"
        columns={columns}
        dataSource={sortedKernels} // TODO: implement pagination when compute_session_node query supports pagination
      />

      <BAIUnmountAfterClose>
        <ContainerLogModal
          open={!!kernelIdForLogModal}
          sessionFrgmt={sessionFrgmtForLogModal || null}
          defaultKernelId={kernelIdForLogModal}
          onCancel={() => {
            setKernelIdForLogModal(undefined);
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default ConnectedKernelList;
