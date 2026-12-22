/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { useAllowedHostNames } from '../hooks';
import BAISelect, { type BAISelectProps } from './BAISelect';
import * as _ from 'lodash-es';
import React from 'react';

export interface AllowedHostNamesSelectProps extends BAISelectProps {}

const AllowedHostNamesSelect: React.FC<AllowedHostNamesSelectProps> = ({
  ...selectProps
}) => {
  const allowedHostNames = useAllowedHostNames();

  return (
    <BAISelect
      {...selectProps}
      options={_.map(allowedHostNames, (hostName) => ({
        value: hostName,
        label: hostName,
      }))}
    />
  );
};

export default AllowedHostNamesSelect;
