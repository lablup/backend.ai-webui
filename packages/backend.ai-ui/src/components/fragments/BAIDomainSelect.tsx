/*
 to-astryx W2-D: antd `Select` -> `BAISelect`, which is now the Astryx-backed
 frontier wrapper (MAPPING §3.1 — static options, single value, so the
 `Selector` branch). The antd `SelectProps` type import goes with it, so this
 module carries no antd specifier (P15). The prop surface is unchanged.
*/
import { BAIDomainSelectQuery } from '../../__generated__/BAIDomainSelectQuery.graphql';
import { useControllableValue } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAISelect, { type BAISelectProps } from '../BAISelect';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

// `adminDomains` returns 10 rows when no bound is given; domains are a
// tenant-level catalog, so one bounded page lists them all.
const DOMAIN_FETCH_LIMIT = 100;

/**
 * Domain picker on `adminDomains` (superadmin, monitor). The value is the
 * domain name. `BAIDomainSelectV2` takes the domain `entityId` (UUID) instead.
 * Only `READY` domains are listed.
 */
const BAIDomainSelect: React.FC<BAISelectProps> = ({ ...selectProps }) => {
  const { t } = useBAIi18n();
  const [value, setValue] = useControllableValue(selectProps);

  const { adminDomains } = useLazyLoadQuery<BAIDomainSelectQuery>(
    graphql`
      query BAIDomainSelectQuery($limit: Int!) {
        adminDomains(
          filter: { state: { equals: READY } }
          orderBy: [{ name: ASC }]
          limit: $limit
        ) {
          items {
            id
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
        value: domain.name,
      }))}
    />
  );
};

export default BAIDomainSelect;
