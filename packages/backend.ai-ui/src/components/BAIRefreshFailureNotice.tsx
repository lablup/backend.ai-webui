/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAIi18n } from '../hooks/useBAIi18n';
import {
  useBackgroundRefreshEnvironment,
  useHasFailedRefresh,
} from '../relay/useFailedRefresh';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { RotateCw } from 'lucide-react';
import React, { useState } from 'react';

export interface BAIRefreshFailureNoticeProps {
  /** Shown in place of content that must not be shown old. */
  isContentHidden?: boolean;
  /** Replaces the default text, for example with what could not be checked. */
  title?: string;
  style?: React.CSSProperties;
}

/** Says that a refresh failed and offers to request it again. Renders nothing otherwise. */
const BAIRefreshFailureNotice: React.FC<BAIRefreshFailureNoticeProps> = ({
  isContentHidden = false,
  title,
  style,
}) => {
  const { t } = useBAIi18n();
  const environment = useBackgroundRefreshEnvironment();
  const hasFailedRefresh = useHasFailedRefresh();
  const [denial, setDenial] = useState<Error>();

  // The retry was denied: the error boundary around the notice replaces the old content.
  if (denial) throw denial;
  if (!environment || !hasFailedRefresh) return null;
  return (
    <div style={style}>
      <Banner
        role="status"
        status="warning"
        data-testid="refresh-failure-notice"
        title={
          title ??
          (isContentHidden
            ? t('comp:BAIRefreshFailureNotice.CouldNotRefresh')
            : t('comp:BAIRefreshFailureNotice.ShowingPreviousContent'))
        }
        endContent={
          <Button
            size="sm"
            icon={<RotateCw size="1em" />}
            label={t('comp:BAIRefreshFailureNotice.TryAgain')}
            clickAction={async () =>
              setDenial(await environment.retryFailedRefreshes())
            }
          />
        }
      />
    </div>
  );
};

export default BAIRefreshFailureNotice;
