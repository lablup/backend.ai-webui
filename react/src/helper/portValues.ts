/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PortSelectFormValues } from '../types/sessionLauncher';
import * as _ from 'lodash-es';

export const MIN_PORT = 1024;
export const MAX_PORT = 65535;

export const isValidPortStr = (portStr: string) => {
  // consider range as valid
  if (isPortRangeStr(portStr)) {
    const splitPortRange = portStr.split(':');
    const [start, end] = splitPortRange.map((v) => parseInt(v));
    return start >= MIN_PORT && end <= MAX_PORT;
  } else if (
    portStr === parseInt(portStr).toString() &&
    parseInt(portStr) >= MIN_PORT &&
    parseInt(portStr) <= MAX_PORT
  ) {
    return true;
  }
  return false;
};

export const isPortRangeStr = (portRange: string) => {
  const splitPortRange = portRange.split(':');
  if (splitPortRange.length === 2) {
    const [start, end] = splitPortRange.map((v) => parseInt(v));
    return start <= end;
  }
  return false;
};

export const parsePortRangeToNumbers = (portRange: string) => {
  const [start, end] = portRange.split(':').map((v) => parseInt(v));
  return _.range(start, end + 1);
};

export const transformPortValuesToNumbers = (
  values: PortSelectFormValues['ports'],
) => {
  return _.flatten(
    _.map(values, (v) =>
      isPortRangeStr(v) ? parsePortRangeToNumbers(v) : parseInt(v),
    ),
  );
};
