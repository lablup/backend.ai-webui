import useBAILogger from '../hooks/useBAILogger';
import React, { useState, useEffect, useEffectEvent } from 'react';

export interface BAIUnmountAfterCloseChildProps {
  open?: boolean;
  isOpen?: boolean;
  afterClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
}

interface BAIUnmountModalAfterCloseProps {
  children: React.ReactElement<BAIUnmountAfterCloseChildProps>;
}

/**
 * Unmounts its single modal or drawer child once the child reports the close
 * (`afterClose` / `afterOpenChange(false)`), keeping the callbacks the call site passed.
 * ui-common Modal has no exit animation, so a modal unmounts right after it closes;
 * a child with one (a drawer) stays mounted until it ends.
 *
 * @example
 * <BAIUnmountAfterClose>
 *   <BAIModal open={isOpen} afterClose={handleAfterClose} />
 * </BAIUnmountAfterClose>
 */
const BAIUnmountAfterClose: React.FC<BAIUnmountModalAfterCloseProps> = ({
  children,
}) => {
  'use memo';
  const { logger } = useBAILogger();
  const childElement = React.Children.only(children);
  const isOpen = childElement.props.open ?? childElement.props.isOpen;

  // JSX children are typed as `ReactElement<any>`, so the child type cannot
  // enforce this; a wrapper between this and the modal would never mount it.
  // Development only: the BAI logger prints nothing in production builds.
  const hasOpenProp =
    'open' in childElement.props || 'isOpen' in childElement.props;
  const reportMissingOpenProp = useEffectEvent(() => {
    logger.error(
      'BAIUnmountAfterClose: its direct child has neither an `open` nor an `isOpen` prop, so it is never rendered. Put the modal or drawer itself directly inside BAIUnmountAfterClose.',
    );
  });
  useEffect(() => {
    if (!hasOpenProp) {
      reportMissingOpenProp();
    }
  }, [hasOpenProp]);

  // Initialized from `isOpen` so a child that mounts open is not unmounted
  // before its effect runs.
  const [afterClosed, setAfterClosed] = useState(() => !isOpen);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAfterClosed(false);
    }
  }, [isOpen]);

  // Derived synchronously so the child mounts on the same render `open` turns true.
  const isMount = isOpen || !afterClosed;

  if (!isMount) {
    return null;
  }

  const originalAfterClose = childElement.props.afterClose;

  const handleModalAfterClose = () => {
    if (originalAfterClose) {
      originalAfterClose();
    }
    setAfterClosed(true);
  };

  const originalAfterOpenChange = childElement.props.afterOpenChange;

  const handleModalAfterOpenChange = (open: boolean) => {
    if (originalAfterOpenChange) {
      originalAfterOpenChange(open);
    }
    if (!open) {
      setAfterClosed(true);
    }
  };

  const clonedChild = React.cloneElement(childElement, {
    afterClose: handleModalAfterClose,
    afterOpenChange: handleModalAfterOpenChange,
  });

  return clonedChild;
};

export default BAIUnmountAfterClose;
