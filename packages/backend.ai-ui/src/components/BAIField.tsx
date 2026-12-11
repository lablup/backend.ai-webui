/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Astryx `Field` whose `labelTooltip` is the shared question icon
 (`BAIQuestionIconWithTooltip`) instead of Astryx's info button.
*/
import BAIQuestionIconWithTooltip from './BAIQuestionIconWithTooltip';
import { Field, FieldLabel, type FieldProps } from '@lablup/ui-common/Field';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import React from 'react';

export interface BAIFieldProps extends Omit<FieldProps, 'labelTooltip'> {
  /** Help shown from a question icon after the label. */
  labelTooltip?: React.ReactNode;
}

const BAIField: React.FC<BAIFieldProps> = ({
  labelTooltip,
  width,
  children,
  ...fieldProps
}) => {
  'use memo';
  if (!labelTooltip || fieldProps.isLabelHidden) {
    return (
      <Field width={width} {...fieldProps}>
        {children}
      </Field>
    );
  }

  const {
    label,
    inputID,
    description,
    isDisabled,
    isOptional,
    isRequired,
    labelIcon,
  } = fieldProps;

  // `Field.label` is a string, so the visible label row is drawn here and
  // Field keeps its own label for assistive technology only.
  return (
    <VStack gap={1} align="stretch" width={width}>
      <HStack gap={1} align="center">
        <FieldLabel
          aria-hidden
          isGroupLabel
          label={label}
          inputID={inputID}
          isDisabled={isDisabled}
          isOptional={isOptional}
          isRequired={isRequired}
          labelIcon={labelIcon}
          onClick={() => {
            if (isDisabled) return;
            const control = document.getElementById(inputID);
            control?.focus();
            control?.click();
          }}
        />
        <BAIQuestionIconWithTooltip title={labelTooltip} />
      </HStack>
      {description ? (
        <Text type="supporting" display="block" aria-hidden>
          {description}
        </Text>
      ) : null}
      <Field {...fieldProps} isLabelHidden>
        {children}
      </Field>
    </VStack>
  );
};

export default BAIField;
