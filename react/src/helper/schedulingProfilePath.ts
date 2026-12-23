/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Addresses of the scheduling profile pages, the one place a profile's values
 are changed. The category is the detail page's `tab`.
*/

export type SchedulingProfileCategory =
  | 'ordering'
  | 'placement'
  | 'session'
  | 'preemption'
  | 'fairShare'
  | 'deployment'
  | 'resourceGroups';

export const SCHEDULING_PROFILE_LIST_PATH = '/admin/scheduler?tab=profiles';

export const getSchedulingProfilePath = (
  profileId: string,
  category: SchedulingProfileCategory,
) => `/admin/scheduler/profiles/${profileId}?tab=${category}`;
