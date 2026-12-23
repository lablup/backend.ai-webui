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
 * Set the list tab of the deployment's kind, which the breadcrumb links to.
 */
export const useDeploymentListCrumb = (kind: DeploymentKind | undefined) => {
  'use memo';
  const location = useWebUILocation();
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const paramKey = deploymentKindParamKey(useRouteScope());
  const hasListHref = !!location.state?.listHref;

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
        },
      },
    );
  });

  useEffect(() => {
    if (kind && !hasListHref) setListHref(kind);
  }, [kind, hasListHref]);
};
