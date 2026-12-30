/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressDetailPageQuery } from '../../__generated__/AppAddressDetailPageQuery.graphql';
import AstryxRouterLink from '../../components/AstryxRouterLink';
import WebUINavigate from '../../components/WebUINavigate';
import { getErrorCode } from '../../helper/forbiddenError';
import { useProjectPath } from '../../hooks/useRouteScope';
import AppAddressAccessTokenModal, {
  type IssuedAccessToken,
} from './components/AppAddressAccessTokenModal';
import AppAddressDetail from './components/AppAddressDetail';
import { BreadcrumbItem, Breadcrumbs } from '@lablup/ui-common/Breadcrumbs';
import {
  BAIAlert,
  BAIFlex,
  BAIUnmountAfterClose,
  isPermissionDeniedCode,
  isValidUUID,
  useInterval,
} from 'backend.ai-ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import { useParams } from 'react-router-dom';

// Poll interval (ms) while the worker has yet to write or remove the address.
const SETTLING_POLL_INTERVAL = 5000;

const query = graphql`
  query AppAddressDetailPageQuery($id: UUID!, $skip: Boolean!) {
    ingressFrontend(id: $id) @skip(if: $skip) @catch {
      subdomain
      state
      ...AppAddressDetail_frontend
    }
  }
`;

const AppAddressDetailPage: React.FC = () => {
  'use memo';
  const { addressId = '' } = useParams<{ addressId: string }>();

  // The tab and the dialogs do not carry over to another address.
  return <AppAddress key={addressId} addressId={addressId} />;
};

const AppAddress: React.FC<{ addressId: string }> = ({ addressId }) => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  const buildProjectPath = useProjectPath();
  const isValidId = isValidUUID(addressId.toLowerCase());
  const variables = {
    // The server rejects a non-UUID argument even when the field is skipped.
    id: isValidId ? addressId : '00000000-0000-0000-0000-000000000000',
    skip: !isValidId,
  };
  // Set once this page released the address.
  const [returnPath, setReturnPath] = useState<string | null>(null);
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);
  // Held here: a new read of the address must not close the only view of it.
  const [issuedToken, setIssuedToken] = useState<IssuedAccessToken | null>(
    null,
  );

  const { ingressFrontend: result } =
    useLazyLoadQuery<AppAddressDetailPageQuery>(query, variables, {
      fetchPolicy: 'store-and-network',
    });

  // Reads again into the same records. A failed read keeps what is on screen.
  const reread = () => {
    fetchQuery<AppAddressDetailPageQuery>(environment, query, variables, {
      fetchPolicy: 'network-only',
    }).subscribe({
      complete: () => setNeedsRead(false),
      error: () => setNeedsRead(true),
    });
  };

  // A refused or missing address is expected (bad-request for both, unless a
  // superadmin asks); any other failure is not the page's to show, and waits
  // while a new token is open.
  if (
    !issuedToken &&
    result &&
    !result.ok &&
    !result.errors.every((error) => {
      const code = getErrorCode(error) ?? '';
      return (
        isPermissionDeniedCode(code) ||
        code.endsWith('_not-found') ||
        code === 'ingress-frontend_read_bad-request'
      );
    })
  ) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'AppAddressDetailPageQuery failed.',
    );
  }
  const frontend = result?.ok ? result.value : null;

  useInterval(
    reread,
    needsRead ||
      frontend?.state === 'PENDING' ||
      frontend?.state === 'RELEASING'
      ? SETTLING_POLL_INTERVAL
      : null,
  );

  // A released address leaves once the worker has closed it.
  if (!frontend && returnPath && !issuedToken)
    return <WebUINavigate to={returnPath} replace />;

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <Breadcrumbs variant="supporting">
        <BreadcrumbItem
          href={buildProjectPath('app-addresses')}
          as={AstryxRouterLink}
        >
          {t('appAddress.AppAddresses')}
        </BreadcrumbItem>
        <BreadcrumbItem isCurrent>
          {frontend?.subdomain ?? addressId}
        </BreadcrumbItem>
      </Breadcrumbs>
      {frontend ? (
        <AppAddressDetail
          frontendFrgmt={frontend}
          onUpdated={reread}
          onReleased={(path) => {
            setReturnPath(path);
            reread();
          }}
          onTokenIssued={setIssuedToken}
        />
      ) : (
        <BAIAlert type="warning" showIcon title={t('appAddress.NotFound')} />
      )}
      <BAIUnmountAfterClose>
        <AppAddressAccessTokenModal
          open={!!issuedToken}
          issued={issuedToken}
          onRequestClose={() => setIssuedToken(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AppAddressDetailPage;
