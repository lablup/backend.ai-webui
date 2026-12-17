/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PrometheusCategorySelectQuery } from '../__generated__/PrometheusCategorySelectQuery.graphql';
import { CATALOG_FETCH_LIMIT } from '../helper/const-vars';
import { BAISelect, BAISelectProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * Category picker for the Prometheus query preset editor. Fetches the category
 * list itself via `useLazyLoadQuery`, so it suspends until the list resolves —
 * the caller owns the `<Suspense>` boundary (see `PrometheusQueryPresetEditorModal`)
 * so it can scope the fallback to just this field and keep the rest of the form
 * interactive. Owns the category-picker defaults (clearable, empty-state copy);
 * control props injected by the enclosing `Form.Item` flow through to the
 * underlying select, and callers can still override any default via props.
 */
const PrometheusCategorySelect: React.FC<BAISelectProps> = (props) => {
  'use memo';
  const { t } = useTranslation();
  const { adminMetricPresetCategories } =
    useLazyLoadQuery<PrometheusCategorySelectQuery>(
      graphql`
        query PrometheusCategorySelectQuery($limit: Int) {
          adminMetricPresetCategories(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      { limit: CATALOG_FETCH_LIMIT },
    );

  // The list may be empty where no categories are seeded; the form must still
  // submit fine with categoryId left null.
  const options = _.map(adminMetricPresetCategories.items, (category) => ({
    label: category.name,
    value: category.entityId,
  }));

  return (
    <BAISelect
      allowClear
      placeholder={t('prometheusQueryPreset.NoCategory')}
      notFoundContent={t('prometheusQueryPreset.NoCategory')}
      options={options}
      {...props}
    />
  );
};

export default PrometheusCategorySelect;
