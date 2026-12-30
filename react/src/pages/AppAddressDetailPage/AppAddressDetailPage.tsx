/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressDetailPageQuery } from '../../__generated__/AppAddressDetailPageQuery.graphql';
import { getErrorCode } from '../../helper/forbiddenError';
import AppAddressDetail from './components/AppAddressDetail';
import { BreadcrumbItem, Breadcrumbs } from '@lablup/ui-common/Breadcrumbs';
import {
  BAIAlert,
  BAIFlex,
  INITIAL_FETCH_KEY,
  isPermissionDeniedCode,
  isValidUUID,
  useFetchKey,
  useInterval,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useParams } from 'react-router-dom';

// Poll interval (ms) while the worker has yet to write or remove the address.
const SETTLING_POLL_INTERVAL = 5000;

const AppAddressDetailPage: React.FC = () => {
  'use memo';
  const { addressId = '' } = useParams<{ addressId: string }>();

  // The tab and the dialogs do not carry over to another address.
  return <AppAddress key={addressId} addressId={addressId} />;
};

const AppAddress: React.FC<{ addressId: string }> = ({ addressId }) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);
  const isValidId = isValidUUID(addressId.toLowerCase());

  const { ingressFrontend: result } =
    useLazyLoadQuery<AppAddressDetailPageQuery>(
      graphql`
        query AppAddressDetailPageQuery($id: UUID!, $skip: Boolean!) {
          ingressFrontend(id: $id) @skip(if: $skip) @catch {
            subdomain
            state
            ...AppAddressDetail_frontend
          }
        }
      `,
      {
        // The server rejects a non-UUID argument even when the field is skipped.
        id: isValidId ? addressId : '00000000-0000-0000-0000-000000000000',
        skip: !isValidId,
      },
      deferredFetchKey === INITIAL_FETCH_KEY
        ? { fetchPolicy: 'store-and-network' }
        : { fetchKey: deferredFetchKey, fetchPolicy: 'network-only' },
    );

  // A refused or missing address is expected; any other failure is not the
  // page's to show.
  if (
    result &&
    !result.ok &&
    !result.errors.every((error) => {
      const code = getErrorCode(error) ?? '';
      return isPermissionDeniedCode(code) || code.endsWith('_not-found');
    })
  ) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'AppAddressDetailPageQuery failed.',
    );
  }
  const frontend = result?.ok ? result.value : null;

  useInterval(
    updateFetchKey,
    (frontend?.state === 'PENDING' || frontend?.state === 'RELEASING') &&
      deferredFetchKey === fetchKey
      ? SETTLING_POLL_INTERVAL
      : null,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      {/* The list of addresses has no route yet. */}
      <Breadcrumbs variant="supporting">
        <BreadcrumbItem isCurrent={false}>
          {t('appAddress.AppAddresses')}
        </BreadcrumbItem>
        <BreadcrumbItem isCurrent>
          {frontend?.subdomain ?? addressId}
        </BreadcrumbItem>
      </Breadcrumbs>
      {frontend ? (
        <AppAddressDetail frontendFrgmt={frontend} />
      ) : (
        <BAIAlert type="warning" showIcon title={t('appAddress.NotFound')} />
      )}
    </BAIFlex>
  );
};

export default AppAddressDetailPage;
