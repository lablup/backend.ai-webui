import { useIntervalValue } from '../hooks';
import { isUndefined } from 'lodash-es';
import React from 'react';

type RenderProp<T> = (data: T) => React.ReactNode;
const BAIIntervalView = <T,>({
  callback,
  render,
  delay,
  triggerKey,
}: {
  callback: () => T;
  render?: RenderProp<T>;
  delay: number | null;
  triggerKey?: string;
}) => {
  const value = useIntervalValue(callback, delay, triggerKey);
  return isUndefined(render) ? value : render(value);
};

export default BAIIntervalView;
