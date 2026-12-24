/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  USER_SETTINGS_PARAM,
  type UserSettingsCategory,
} from '../helper/userSettingsModal';
import { parseAsString, useQueryState } from 'nuqs';

/** Entry point for in-app triggers. Pushes, so Back closes the modal. */
export const useUserSettingsModal = () => {
  'use memo';
  const [, setRawCategory] = useQueryState(
    USER_SETTINGS_PARAM,
    parseAsString.withOptions({ history: 'push' }),
  );

  return {
    open: (category: UserSettingsCategory = 'general') =>
      setRawCategory(category),
  };
};
