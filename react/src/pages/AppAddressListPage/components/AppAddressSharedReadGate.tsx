/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressSharedReadGateQuery } from '../../../__generated__/AppAddressSharedReadGateQuery.graphql';
import { BAIAlert } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * Draws the children only for a caller who may read the project's shares: the
 * server answers a refused search `data: null`.
 */
const AppAddressSharedReadGate: React.FC<{
  projectId: string;
  children: React.ReactNode;
}> = ({ projectId, children }) => {
  'use memo';
  const { t } = useTranslation();
  const { myHeldPermissions } = useLazyLoadQuery<AppAddressSharedReadGateQuery>(
    graphql`
      query AppAddressSharedReadGateQuery($input: MyHeldPermissionsInput!) {
        myHeldPermissions(input: $input) {
          items {
            permissions
          }
        }
      }
    `,
    {
      input: {
        items: [
          {
            scopeType: 'project',
            scopeId: projectId,
            entityType: 'entity_share',
          },
        ],
      },
    },
    { fetchPolicy: 'network-only' },
  );

  return myHeldPermissions.items[0]?.permissions.includes('READ') ? (
    children
  ) : (
    <BAIAlert type="info" showIcon title={t('appAddress.ShareListDenied')} />
  );
};

export default AppAddressSharedReadGate;
