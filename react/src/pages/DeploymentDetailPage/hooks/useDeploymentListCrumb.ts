/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type DeploymentKind,
  deploymentKindParamKey,
} from '../../../helper/deploymentKind';
import { useWebUILocation, useWebUINavigate } from '../../../hooks';
import { useProjectPath, useRouteScope } from '../../../hooks/useRouteScope';
import { useEffect, useEffectEvent } from 'react';

/**
 * A detail page opened without a list has no `listHref` in its location state.
 * Set the list tab of the deployment's kind, which the breadcrumb links to, and
 * set it again when the kind changes. An address a list passed stays.
 */
export const useDeploymentListCrumb = (kind: DeploymentKind | undefined) => {
  'use memo';
  const location = useWebUILocation();
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const paramKey = deploymentKindParamKey(useRouteScope());
  // `listHrefKind` marks an address this hook set.
  const needsListHref =
    !location.state?.listHref ||
    (!!location.state.listHrefKind && location.state.listHrefKind !== kind);

  const setListHref = useEffectEvent((listKind: DeploymentKind) => {
    const search = new URLSearchParams({ [paramKey]: listKind }).toString();
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      {
        replace: true,
        state: {
          ...location.state,
          listHref: `${buildProjectPath('deployments')}?${search}`,
          listHrefKind: listKind,
        },
      },
    );
  });

  useEffect(() => {
    if (kind && needsListHref) setListHref(kind);
  }, [kind, needsListHref]);
};
