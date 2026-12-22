/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RoleDetailDrawerByEntityIdQuery } from '../../../__generated__/RoleDetailDrawerByEntityIdQuery.graphql';
import RoleDetailDrawerV2 from './RoleDetailDrawerV2';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface RoleDetailDrawerByEntityIdProps {
  roleEntityId: string;
  onClose: () => void;
}

/**
 * The role drawer for a role the list does not hold. Renders nothing when the
 * role does not exist or cannot be read.
 */
const RoleDetailDrawerByEntityId: React.FC<RoleDetailDrawerByEntityIdProps> = ({
  roleEntityId,
  onClose,
}) => {
  'use memo';
  const { role } = useLazyLoadQuery<RoleDetailDrawerByEntityIdQuery>(
    graphql`
      query RoleDetailDrawerByEntityIdQuery($id: UUID!) {
        role(id: $id) @catch(to: NULL) {
          ...RoleDetailDrawerV2Fragment
        }
      }
    `,
    { id: roleEntityId },
    { fetchPolicy: 'store-and-network' },
  );

  return role ? (
    <RoleDetailDrawerV2 open roleFrgmt={role} onClose={onClose} />
  ) : null;
};

export default RoleDetailDrawerByEntityId;
