/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { queryOptions } from '@tanstack/react-query';
import type { ImageMetaData } from 'backend.ai-ui';

/** The one query for `resources/image_metadata.json`, shared by every hook that reads it. */
export const imageMetadataQueryOptions = () =>
  queryOptions({
    queryKey: ['backendai-metadata-for-suspense'],
    queryFn: (): Promise<ImageMetaData> =>
      fetch('resources/image_metadata.json').then((response) =>
        response.json(),
      ),
    retry: false,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
