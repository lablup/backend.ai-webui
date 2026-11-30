/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../hooks';
import { useMyAppConfig } from '../../hooks/useAppConfig';
import { useThemeFamilyMirror } from '../../hooks/useCustomThemeConfig';
import React, {
  startTransition,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';

/**
 * Copies the signed-in account's `userConfig.themeFamily` into the family
 * mirror, which survives logout, then renders `children` (the shell) one
 * commit after the app-level theme took that family. Must not render a
 * `<Theme>` itself (ADR 0043).
 */
const AccountThemeFamilyGate = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  'use memo';
  // Sign-in fills `userConfig` before the client becomes ready.
  useSuspendedBackendaiClient();
  const [userConfigFamily, , , userConfigStatus] = useMyAppConfig(
    'userConfig',
    'themeFamily',
  );
  const accountFamily =
    typeof userConfigFamily === 'string' ? userConfigFamily : undefined;
  const [mirroredFamily, setMirroredFamily] = useThemeFamilyMirror();
  // A failed sign-in read keeps the mirrored family.
  const isMirrorSynced =
    userConfigStatus !== 'loaded' || mirroredFamily === accountFamily;
  const [isShellAllowed, setIsShellAllowed] = useState(isMirrorSynced);

  // Only until the shell is allowed: after that, User Settings writes the
  // mirror itself, once the server accepted the change.
  const syncMirror = useEffectEvent(() => {
    if (!isShellAllowed && !isMirrorSynced) setMirroredFamily(accountFamily);
  });
  useEffect(() => {
    syncMirror();
  }, [accountFamily]);

  // The extra commit is the point: the shell must mount after the commit in
  // which the app-level theme switches family, never in it. A transition, so a
  // shell that suspends does not bring the Suspense fallback back.
  useEffect(() => {
    if (isMirrorSynced) startTransition(() => setIsShellAllowed(true));
  }, [isMirrorSynced]);

  return isShellAllowed ? children : null;
};

export default AccountThemeFamilyGate;
