/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerLogModalWithLazyQueryLoaderQuery } from '../../__generated__/ContainerLogModalWithLazyQueryLoaderQuery.graphql';
import ContainerLogModal from './ContainerLogModalLazy';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { graphql, useLazyLoadQuery } from 'react-relay';

const ContainerLogModalWithLazyQueryLoader: React.FC<{
  /** The session `entityId`. */
  sessionId?: string;
  open: boolean;
  loading: boolean;
  onRequestClose?: () => void;
}> = ({ sessionId, open, loading, onRequestClose }) => {
  const { session } =
    useLazyLoadQuery<ContainerLogModalWithLazyQueryLoaderQuery>(
      graphql`
        query ContainerLogModalWithLazyQueryLoaderQuery(
          $sessionId: UUID!
          $skip: Boolean!
        ) {
          session(id: $sessionId) @skip(if: $skip) {
            ...ContainerLogModalFragment
          }
        }
      `,
      {
        sessionId: sessionId ?? '',
        skip: !sessionId,
      },
      {
        fetchPolicy: sessionId ? 'network-only' : 'store-only',
      },
    );

  return (
    <BAIUnmountAfterClose>
      <ContainerLogModal
        sessionFrgmt={session || null}
        open={open}
        loading={loading}
        onCancel={() => {
          onRequestClose && onRequestClose();
        }}
      />
    </BAIUnmountAfterClose>
  );
};

export default ContainerLogModalWithLazyQueryLoader;
