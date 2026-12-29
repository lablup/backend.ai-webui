/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { baiSignedRequestWithPromise } from '../helper';

export const useBaiSignedRequestWithPromise = () => {
  const baiClient = useSuspendedBackendaiClient();
  return <ResponseType = any,>({
    method,
    url,
    body = null,
  }: {
    method: string;
    url: string;
    body?: any;
  }): Promise<ResponseType> =>
    baiSignedRequestWithPromise<ResponseType>({
      method,
      url,
      body,
      client: baiClient,
    });
};
