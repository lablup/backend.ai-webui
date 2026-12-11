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
  label,
  inputID,
  labelID,
  isGroupLabel,
  isLabelHidden,
  description,
  descriptionID,
  isDisabled,
  isOptional,
  isRequired,
  labelIcon,
  status,
  statusVariant,
  children,
  ...rootProps
}) => {
  'use memo';
  const fieldProps = {
    label,
    inputID,
    labelID,
    isGroupLabel,
    isLabelHidden,
    description,
    descriptionID,
    isDisabled,
    isOptional,
    isRequired,
    labelIcon,
    status,
    statusVariant,
  };

  if (!labelTooltip || isLabelHidden) {
    return (
      <Field
        {...rootProps}
        {...fieldProps}
        // A hidden label has no row for the icon; Field keeps its own button.
        labelTooltip={
          typeof labelTooltip === 'string' ? labelTooltip : undefined
        }
      >
        {children}
      </Field>
    );
  }

  // `Field.label` is a string, so the visible label row is drawn here and
  // Field keeps its own label for assistive technology only.
  return (
    <VStack gap={1} align="stretch" {...rootProps}>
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
            // As a native label: selecting its text does not activate.
            if (isDisabled || !document.getSelection()?.isCollapsed) return;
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
