/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../../../form-engine';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import { Grid } from '@lablup/ui-common/Grid';
import { BAINumberInput, BAIText } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';

/** One weight per resource slot type; an empty one uses the default weight. */
const SchedulingFairShareWeightFields: React.FC<{
  storedSlotNames: ReadonlyArray<string>;
}> = ({ storedSlotNames }) => {
  'use memo';
  const { t } = useTranslation();
  const { resourceSlotsInRG, mergedResourceSlots } = useResourceSlotsDetails();
  const slotNames = _.uniq([...storedSlotNames, ..._.keys(resourceSlotsInRG)]);

  return (
    <Grid columns={2} columnGap={3} rowGap={2} align="center" width="100%">
      {_.map(slotNames, (slotName) => {
        const label = mergedResourceSlots[slotName]?.description || slotName;
        return (
          <React.Fragment key={slotName}>
            <BAIText>{label}</BAIText>
            <Form.Item
              // A slot name has dots, which a name path keeps as one key.
              name={['resourceWeights', slotName]}
              style={{ marginBottom: 0, minWidth: 0 }}
              rules={[
                {
                  validator: (_rule, value: number | null | undefined) =>
                    _.isNil(value) ||
                    (value > 0 && value < 1e6 && _.round(value, 4) === value)
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(t('schedulingProfile.WeightRange')),
                        ),
                },
              ]}
            >
              <BAINumberInput
                width="100%"
                aria-label={label}
                placeholder={t('fairShare.UsingDefault')}
                min={0}
                step={0.1}
                hasClear
              />
            </Form.Item>
          </React.Fragment>
        );
      })}
    </Grid>
  );
};

export default SchedulingFairShareWeightFields;
