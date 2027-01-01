/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspenseTanQuery } from './reactQueryAlias';

export type TemplateItem = {
  category: string;
  name: string;
  redirect: string;
  src: string;
  title: string;
};

export type AppTemplate = {
  [key: string]: TemplateItem[];
};

export type AppTemplateConfig = {
  appTemplate: AppTemplate;
  /**
   * When true, the app launcher (app control modal) is hidden for batch-type
   * sessions across the session list, notifications, and the session detail
   * drawer.
   */
  hideAppsOnBatchSession: boolean;
};

/**
 * Reads `resources/app_template.json` and exposes its top-level config: the
 * `appTemplate` map plus feature flags such as `hideAppsOnBatchSession`.
 */
export const useSuspendedAppTemplateConfig = (): AppTemplateConfig => {
  const { data } = useSuspenseTanQuery<AppTemplateConfig>({
    queryKey: ['backendai-app-template'],
    queryFn: () => {
      return fetch('resources/app_template.json')
        .then((res) => res.json())
        .then((res) => ({
          appTemplate: res.appTemplate ?? {},
          hideAppsOnBatchSession: res.hideAppsOnBatchSession ?? false,
        }));
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
  return data;
};
