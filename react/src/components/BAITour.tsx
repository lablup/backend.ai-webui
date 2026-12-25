/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Tour, type TourProps } from '@lablup/ui-common/lab';
import React, { useState } from 'react';

export type BAITourProps = Omit<TourProps, 'activeId' | 'onActiveIdChange'>;

// lab `Tour` is controlled; every WebUI tour starts at its first step.
const BAITour: React.FC<BAITourProps> = ({ steps, ...tourProps }) => {
  'use memo';
  const [activeId, setActiveId] = useState<string | null>(steps[0]?.id ?? null);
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
