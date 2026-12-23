import { useBAIOffsetPageState } from '../hooks/reactPaginationQueryOptions';
import SessionSchedulingHistoryTable from './SessionSchedulingHistoryTable';
import {
  BAIFetchKeyButton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  useFetchKey,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

interface SessionSchedulingHistoryModalProps extends Omit<
  BAIModalProps,
  'children' | 'title'
> {
  /** The session `entityId`. */
  sessionId: string;
}

const SessionSchedulingHistoryModal = ({
  open,
  loading,
  sessionId,
  onCancel,
  ...modalProps
}: SessionSchedulingHistoryModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const { variables, tablePaginationOption, setTablePaginationOption } =
    useBAIOffsetPageState({ pageSize: 10, orderFields: [] });

  const deferredOpenValue = useDeferredValue(open);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const deferredVariables = useDeferredValue(variables);
  return (
    <BAIModal
      title={t('session.SessionSchedulingHistory')}
      loading={loading || deferredOpenValue !== open}
      open={open}
      variant="fullscreen"
      footer={null}
      onCancel={onCancel}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="end" wrap="wrap" gap="sm">
          <BAIFetchKeyButton
            value={fetchKey}
            onChange={updateFetchKey}
            loading={deferredFetchKey !== fetchKey}
            autoUpdateDelay={null}
          />
        </BAIFlex>
        <SessionSchedulingHistoryTable
          sessionId={sessionId}
          limit={deferredVariables.limit}
          offset={deferredVariables.offset}
          fetchKey={deferredFetchKey}
          fetchPolicy={deferredOpenValue ? 'network-only' : 'store-only'}
          loading={
            deferredFetchKey !== fetchKey || deferredVariables !== variables
          }
          pagination={{
            pageSize: tablePaginationOption.pageSize,
            current: tablePaginationOption.current,
            onChange: (current, pageSize) => {
              setTablePaginationOption({ current, pageSize });
            },
          }}
        />
      </BAIFlex>
    </BAIModal>
  );
};

export default SessionSchedulingHistoryModal;
