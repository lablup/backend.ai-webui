/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAIi18n } from '../hooks/useBAIi18n';
import type { RefreshRegion } from '../relay/BackgroundRefreshEnvironment';
import {
  useBackgroundRefreshEnvironment,
  useHasFailedRefreshInRegion,
  useRefreshDenial,
} from '../relay/useFailedRefresh';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { RotateCw } from 'lucide-react';
import React from 'react';

export interface BAIRefreshFailureNoticeProps {
  /** Omitted, the notice speaks for the page: every query outside a region. */
  region?: RefreshRegion;
  /** The region hides its old content, so the notice does not mention it. */
  isContentHidden?: boolean;
  style?: React.CSSProperties;
}

/** Says that a refresh failed and offers to request it again. Renders nothing otherwise. */
const BAIRefreshFailureNotice: React.FC<BAIRefreshFailureNoticeProps> = ({
  region = null,
  isContentHidden = false,
  style,
}) => {
  const { t } = useBAIi18n();
  const environment = useBackgroundRefreshEnvironment();
  const hasFailedRefresh = useHasFailedRefreshInRegion(region);
  const denial = useRefreshDenial(region);

  // The retry was denied: the error boundary around the content takes over.
  if (denial) throw denial;
  if (!environment || !hasFailedRefresh) return null;
  return (
    <div style={style}>
      <Banner
        role="status"
        status="warning"
        data-testid="refresh-failure-notice"
        title={
          isContentHidden
            ? t('comp:BAIRefreshFailureNotice.CouldNotRefresh')
            : t('comp:BAIRefreshFailureNotice.ShowingPreviousContent')
        }
        endContent={
          <Button
            size="sm"
            icon={<RotateCw size="1em" />}
            label={t('comp:BAIRefreshFailureNotice.TryAgain')}
            clickAction={() => environment.retryFailedRefreshes(region)}
          />
        }
      />
    </div>
  );
};

export default BAIRefreshFailureNotice;
