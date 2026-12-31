/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Tour, type TourProps } from '@lablup/ui-common/lab';
import React, { useState } from 'react';

interface BAITourProps extends Omit<
  TourProps,
  'activeId' | 'onActiveIdChange'
> {}

/**
 * lab `Tour` that starts at its first step when it mounts and keeps the active
 * step itself. It never closes on its own: unmount it in `onEnd`.
 */
const BAITour: React.FC<BAITourProps> = ({ steps, ...tourProps }) => {
  const [activeId, setActiveId] = useState(steps[0]?.id ?? null);

  return (
    <Tour
      {...tourProps}
      steps={steps}
      activeId={activeId}
      onActiveIdChange={setActiveId}
    />
  );
};

export default BAITour;
