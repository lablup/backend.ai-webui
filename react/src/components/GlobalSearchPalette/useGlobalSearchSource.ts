/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../hooks';
import { useCurrentUserRole } from '../../hooks/backendai';
import { useActiveProjectName } from '../../hooks/useRouteScope';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import { useWebUIMenuItems } from '../../hooks/useWebUIMenuItems';
import { toMenuIcons, toMenuSources } from './buildHits';
import type { GroupedMenuNode } from './buildHits';
import { baseHitId, rankHits, warmRanker } from './rank';
import {
  getBootstrapRows,
  getSearchArtifacts,
  getTranslators,
} from './searchArtifacts';
import type { SearchConfigFlags, SearchContext, SearchHit } from './types';
import { useRecentSearchHits } from './useRecentSearchHits';
import type { SearchSource } from '@lablup/ui-common/Typeahead';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export { toTranslator } from './searchArtifacts';

/** The one place the palette reads deployment config off the client. */
export const toSearchConfigFlags = (config: {
  fasttrackEndpoint?: string | null;
  manualUrl?: string | null;
}): SearchConfigFlags => ({
  fasttrackEndpoint: config.fasttrackEndpoint || null,
  isHelpHidden: config.manualUrl?.trim() === '',
});

interface GlobalSearchSource extends SearchSource<SearchHit> {
  /** Astryx signals selection by id only; ids may carry `recent:` / `#found=`. */
  getHit: (id: string) => SearchHit | undefined;
  /** The row glyph: an action's own, or the live menu's for the hit's page. */
  getIcon: (hit: SearchHit) => ReactNode | undefined;
}

/**
 * The palette's `SearchSource`: every visible page / tab / setting hit, ranked
 * against the current locale and English. Empty query shows recents plus the
 * full page list, grouped the way the sidebar is. The hits themselves and the
 * bootstrap rows come from `searchArtifacts`, whose cache outlives this hook.
 */
export const useGlobalSearchSource = (): GlobalSearchSource => {
  const { i18n } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const loginConfig = useEffectiveLoginConfig();
  const currentUserRole = useCurrentUserRole();
  const projectName = useActiveProjectName();
  const {
    generalMenu,
    adminMenu,
    groupedGeneralMenu,
    groupedAdminMenu,
    blockList,
    inactiveList,
  } = useWebUIMenuItems();
  const [recentSearchHits] = useRecentSearchHits();
  const { logger } = useBAILogger();

  const { t: translate, tEn: translateEn } = getTranslators(i18n);

  const menuSources = [
    ...toMenuSources(groupedGeneralMenu as Array<GroupedMenuNode>, {
      ungroupedLabel: translate('webui.menu.groupName.General'),
    }),
    ...toMenuSources(groupedAdminMenu as Array<GroupedMenuNode>, {
      scopeLabel: translate('webui.menu.Administration'),
    }),
  ];

  const iconByMenuKey = {
    ...toMenuIcons(groupedGeneralMenu as Array<GroupedMenuNode>),
    ...toMenuIcons(groupedAdminMenu as Array<GroupedMenuNode>),
  };

  const ctx: SearchContext = {
    isSuperAdmin: currentUserRole === 'superadmin',
    isManagerVersionCompatibleWith: (version: string) =>
      !!baiClient?.isManagerVersionCompatibleWith?.(version),
    config: toSearchConfigFlags(loginConfig),
    visibleMenuKeys: new Set(
      _.map([...generalMenu, ...adminMenu], (item) => item.key as string),
    ),
    disabledMenuKeys: new Set([
      ..._.map(
        _.filter([...generalMenu, ...adminMenu], 'disabled'),
        (item) => item.key as string,
      ),
      // `settings` has no menu entry to be disabled, only a tab.
      ...(_.includes(inactiveList, 'settings') ? ['settings'] : []),
    ]),
    blockedMenuKeys: new Set(blockList ?? []),
    t: translate,
    tEn: translateEn,
  };

  const artifacts = getSearchArtifacts({
    menuSources,
    projectName,
    ctx,
    fallbackGroup: translate('webui.menu.groupName.General'),
    groupLabels: {
      create: translate('webui.search.group.Create'),
      appearance: translate('webui.search.group.Appearance'),
      panels: translate('webui.search.group.PanelsAndHelp'),
    },
  });
  const { hits, hitById } = artifacts;
  const bootstrapRows = getBootstrapRows(
    artifacts,
    recentSearchHits,
    translate,
  );
  const recentIds = _.map(recentSearchHits, 'id');

  // Index drift is silent otherwise: a menu page with no indexed entry simply
  // never appears in the palette.
  const reportDrift = useEffectEvent((missing: Array<string>) => {
    logger.debug(
      `[global-search] ${missing.length} menu key(s) have no search-index entry: ${missing.join(', ')}`,
    );
  });
  const indexedMenuKeys = new Set(
    _.compact(_.map(_.reject(hits, { kind: 'action' }), 'menuKey')),
  );
  const missingMenuKeys = _.filter(
    [...ctx.visibleMenuKeys],
    (key) => !indexedMenuKeys.has(key),
  );
  const missingMenuKeysSignature = missingMenuKeys.join(',');
  useEffect(() => {
    if (missingMenuKeysSignature) {
      reportDrift(missingMenuKeysSignature.split(','));
    }
  }, [missingMenuKeysSignature]);

  // The ranker's index is the first keystroke's whole cost. Build it while the
  // user is still reading the bootstrap list; the header's idle warm-up cannot,
  // because on a genuine first open the hits do not exist yet.
  useEffect(() => {
    const warm = () => warmRanker(hits, translate, translateEn);
    if (typeof requestIdleCallback === 'function') {
      const handle = requestIdleCallback(warm);
      return () => cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(warm, 0);
    return () => window.clearTimeout(handle);
  }, [hits, translate, translateEn]);

  return {
    search: (query: string) =>
      rankHits(query, hits, {
        t: translate,
        tEn: translateEn,
        recentIds,
      }),
    bootstrap: () => bootstrapRows,
    getHit: (id: string) => hitById[baseHitId(id)],
    getIcon: (hit: SearchHit) =>
      hit.icon ?? (hit.menuKey ? iconByMenuKey[hit.menuKey] : undefined),
  };
};
