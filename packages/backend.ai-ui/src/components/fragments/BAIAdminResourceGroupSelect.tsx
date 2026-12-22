/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { BAIAdminResourceGroupSelectPaginationQuery } from '../../__generated__/BAIAdminResourceGroupSelectPaginationQuery.graphql';
import { BAIAdminResourceGroupSelect_resourceGroupsFragment$key } from '../../__generated__/BAIAdminResourceGroupSelect_resourceGroupsFragment.graphql';
import { useControllableValue } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import { useState } from 'react';
import { usePaginationFragment } from 'react-relay';
import { graphql } from 'relay-runtime';

export interface BAIAdminResourceGroupSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /**
   * P3C-6: this is the ASTRYX fragment key. Ticket 27 typed it as the legacy
   * `BAIAdminResourceGroupSelect_resourceGroupsFragment$key` while the
   * `graphql` tag below declares `BAIAdminResourceGroupSelect_...` — the
   * two happen to be structurally identical, so tsc accepted a consumer that
   * spread the LEGACY fragment into this component, which would then find no
   * data at runtime. Fixed here as part of the flip.
   */
  queryRef: BAIAdminResourceGroupSelect_resourceGroupsFragment$key;
  /** Plain key(s), as the antd `BAIAdminResourceGroupSelect` exposes. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
}

const BAIAdminResourceGroupSelect: React.FC<
  BAIAdminResourceGroupSelectProps
> = ({ queryRef, multiple = false, isLoading, ...selectProps }) => {
  'use memo';
  const { t } = useBAIi18n();
  const [controllableValue, setControllableValue] = useControllableValue<
    string | Array<string> | null | undefined
  >(selectProps as Record<string, unknown>, {
    valuePropName: 'value',
    trigger: 'onChange',
  });
  const [searchStr, setSearchStr] = useState<string>('');

  const { data, loadNext, isLoadingNext, refetch, hasNext } =
    usePaginationFragment<
      BAIAdminResourceGroupSelectPaginationQuery,
      BAIAdminResourceGroupSelect_resourceGroupsFragment$key
    >(
      graphql`
        fragment BAIAdminResourceGroupSelect_resourceGroupsFragment on Query
        @argumentDefinitions(
          first: { type: "Int", defaultValue: 10 }
          after: { type: "String" }
          filter: { type: "ResourceGroupFilter" }
        )
        @refetchable(queryName: "BAIAdminResourceGroupSelectPaginationQuery") {
          adminResourceGroups(first: $first, after: $after, filter: $filter)
            @connection(
              key: "BAIAdminResourceGroupSelect_adminResourceGroups"
            ) {
            count
            edges {
              node {
                id
                name
              }
            }
          }
        }
      `,
      queryRef,
    );

  const selectedKeys = _.compact(_.castArray(controllableValue ?? []));

  const options = _.compact(
    _.map(data.adminResourceGroups?.edges, (item) =>
      item?.node?.name
        ? { value: item.node.name, label: item.node.name }
        : null,
    ),
  );

  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => ({
      label: key,
      value: key,
    }));
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIAdminResourceGroupSelect.PlaceHolder')}
      {...selectProps}
      multiple={multiple}
      isLoading={isLoading}
      isLoadingNext={isLoadingNext}
      total={data.adminResourceGroups?.count ?? undefined}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const keys = _.map(_.compact(_.castArray(next ?? [])), (v) => v.value);
        setControllableValue(multiple ? keys : keys[0], undefined);
      }}
      searchValue={searchStr}
      onSearch={(next) => {
        setSearchStr(next);
        refetch({
          filter: next ? { name: { contains: next } } : null,
        });
      }}
      endReached={() => {
        hasNext && loadNext(10);
      }}
    />
  );
};

export default BAIAdminResourceGroupSelect;
