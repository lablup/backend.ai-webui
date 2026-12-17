/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { BAIDomainSelectV2Query } from '../../__generated__/BAIDomainSelectV2Query.graphql';
import { useControllableValue } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAISelect, { type BAISelectProps } from '../BAISelect';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export interface BAIDomainSelectV2Props extends Omit<
  BAISelectProps,
  'options'
> {}

// `adminDomains` returns 10 rows when no bound is given; domains are a
// tenant-level catalog, so one bounded page lists them all.
const DOMAIN_FETCH_LIMIT = 100;

/**
 * Sibling of `BAIDomainSelect` on `adminDomains`: shows the domain name but
 * its value is the domain `entityId` (UUID). Superadmin and monitor only.
 * Only `READY` domains are listed.
 */
const BAIDomainSelectV2: React.FC<BAIDomainSelectV2Props> = ({
  ...selectProps
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const [value, setValue] = useControllableValue(selectProps);

  const { adminDomains } = useLazyLoadQuery<BAIDomainSelectV2Query>(
    graphql`
      query BAIDomainSelectV2Query($limit: Int!) {
        adminDomains(
          filter: { state: { equals: READY } }
          orderBy: [{ name: ASC }]
          limit: $limit
        ) {
          items {
            id
            entityId
            name
          }
        }
      }
    `,
    { limit: DOMAIN_FETCH_LIMIT },
    {
      fetchPolicy: 'store-and-network',
    },
  );
  return (
    <BAISelect
      placeholder={t('comp:BAIDomainSelect.SelectDomain')}
      {...selectProps}
      value={value}
      onChange={(_value, option) => {
        setValue(_value, option);
      }}
      options={_.map(adminDomains?.items, (domain) => ({
        label: domain.name,
        value: domain.entityId,
      }))}
    />
  );
};

export default BAIDomainSelectV2;
