/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  useCreationFailure,
  type CreationKind,
} from '../hooks/useCreationFailure';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';

interface CreationRefusalBannerProps {
  /** Why the server rejected a deployment or revision create. */
  error: unknown;
  kind: Exclude<CreationKind, 'session'>;
}

/** Shown at the top of the dialog that keeps what the user entered. */
const CreationRefusalBanner: React.FC<CreationRefusalBannerProps> = ({
  error,
  kind,
}) => {
  'use memo';

  const { token } = useTheme();
  const describeFailure = useCreationFailure();
  const failure = describeFailure(error, kind);

  return (
    <Banner
      // The submit button may be far below the top of a long form.
      ref={(node: HTMLElement | null) => {
        node?.scrollIntoView?.({ block: 'nearest' });
      }}
      role="alert"
      status="error"
      title={failure.title}
      description={
        failure.isKnownReason || !failure.code
          ? failure.reason
          : `${failure.reason} (${failure.code})`
      }
      style={{ marginBottom: token('--spacing-5') }}
    />
  );
};

export default CreationRefusalBanner;
