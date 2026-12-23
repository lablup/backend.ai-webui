/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getErrorCode, parseForbiddenCode } from '../helper/forbiddenError';
import { useErrorMessageResolver } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

/** What the user was creating. `revision` adds to an existing deployment. */
export type CreationKind = 'session' | 'deployment' | 'revision';

/** The words for a failed session, deployment or revision create. */
export const useCreationFailure = () => {
  'use memo';

  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();

  return (error: unknown, kind: CreationKind) => {
    const code = getErrorCode(error);
    const forbidden = parseForbiddenCode(code);
    const refusal = forbidden && `${forbidden.target}_${forbidden.action}`;

    const imageReason = {
      session: t('forbidden.ImageSession'),
      deployment: t('forbidden.ImageDeployment'),
      revision: t('forbidden.ImageRevision'),
    }[kind];
    const reasons: Record<string, string> = {
      image_create: imageReason,
      image_update: imageReason,
      vfolder_create: t('forbidden.VFolder'),
      vfolder_update: t('forbidden.VFolder'),
      session_create: t('forbidden.CreateSession'),
      deployment_create: t('forbidden.CreateDeployment'),
      'model-deployment_create': t('forbidden.CreateDeployment'),
      deployment_update: t('forbidden.UpdateDeployment'),
    };
    const knownReason = refusal ? reasons[refusal] : undefined;

    return {
      title: {
        session: t('forbidden.CannotStartSession'),
        deployment: t('forbidden.CannotCreateDeployment'),
        revision: t('forbidden.CannotAddRevision'),
      }[kind],
      // `getErrorMessage` appends the code of a REST failure; the callers show
      // the code themselves.
      reason: knownReason ?? getErrorMessage(error).replace(` (${code})`, ''),
      code,
      isForbidden: !!forbidden,
      isKnownReason: !!knownReason,
      isImageRefusal: forbidden?.target === 'image',
    };
  };
};
