/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingKindFormItemQuery } from '../../../__generated__/SchedulingKindFormItemQuery.graphql';
import { Form } from '../../../form-engine';
import { BAISelect } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The select of a scheduler or an agent selector, over the kinds of the server. */
const SchedulingKindFormItem: React.FC<{
  kind: 'scheduler' | 'agentSelector';
  name: string;
  label: string;
  currentValue: string;
}> = ({ kind, name, label, currentValue }) => {
  'use memo';
  const data = useLazyLoadQuery<SchedulingKindFormItemQuery>(
    graphql`
      query SchedulingKindFormItemQuery {
        schedulers {
          name
        }
        agentSelectors {
          name
        }
      }
    `,
    {},
  );
  const names = _.uniq([
    ..._.map(
      kind === 'scheduler' ? data.schedulers : data.agentSelectors,
      'name',
    ),
    currentValue,
  ]);

  return (
    <Form.Item name={name} style={{ marginBottom: 0 }}>
      <BAISelect
        showSearch={false}
        aria-label={label}
        options={_.map(names, (value) => ({
          label: kind === 'scheduler' ? _.toUpper(value) : value,
          value,
        }))}
      />
    </Form.Item>
  );
};

export default SchedulingKindFormItem;
