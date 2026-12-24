/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RefreshRegionContext } from '../relay/BackgroundRefreshEnvironment';
import { useHasFailedRefreshInRegion } from '../relay/useFailedRefresh';
import BAIRefreshFailureNotice from './BAIRefreshFailureNotice';
import React, { useState } from 'react';

export interface BAIRefreshRegionProps {
  /**
   * Hides the children while their refresh failed, for values that must not be
   * shown old. They stay mounted, so a later refresh brings them back.
   */
  hidesOldContent?: boolean;
  noticeStyle?: React.CSSProperties;
  children?: React.ReactNode;
}

/** A part of the page that reports the failed refreshes of its own queries. */
const BAIRefreshRegion: React.FC<BAIRefreshRegionProps> = ({
  hidesOldContent = false,
  noticeStyle,
  children,
}) => {
  const [region] = useState<object>(() => ({}));
  const isHidden = useHasFailedRefreshInRegion(region) && hidesOldContent;
  return (
    <RefreshRegionContext value={region}>
      <BAIRefreshFailureNotice
        region={region}
        isContentHidden={hidesOldContent}
        style={noticeStyle}
      />
      {hidesOldContent ? (
        <div style={{ display: isHidden ? 'none' : 'contents' }}>
          {children}
        </div>
      ) : (
        children
      )}
    </RefreshRegionContext>
  );
};

export default BAIRefreshRegion;
