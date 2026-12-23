/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEffect, useRef, type RefObject } from 'react';

/**
 * Whether the window is still open and mounted, for a submit handler to read
 * after an `await`: a window closed meanwhile sends nothing.
 */
export const useIsOpenRef = (open: boolean): RefObject<boolean> => {
  'use memo';
  const isOpenRef = useRef(open);
  useEffect(() => {
    isOpenRef.current = open;
    return () => {
      isOpenRef.current = false;
    };
  }, [open]);
  return isOpenRef;
};
