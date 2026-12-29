/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentTokenInputCreateMutation } from '../../__generated__/DeploymentTokenInputCreateMutation.graphql';
import { App } from '../../app-shim';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIFlex,
  BAITextInput,
  useBAILogger,
  useControllableValue,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { PlusIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

/** A token made from the chat expires after this many hours. */
const NEW_TOKEN_LIFETIME_HOURS = 24;

interface DeploymentTokenInputProps {
  deploymentId?: string | null;
  value?: string;
  onChange?: (value: string) => void;
  /** Called with the token text right after the create button made one. */
  onTokenCreated?: (token: string) => void;
  style?: CSSProperties;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * The token text of a deployment is shown once, when the token is created, so
 * the user pastes one or creates a new one here.
 */
const DeploymentTokenInput: React.FC<DeploymentTokenInputProps> = ({
  deploymentId,
  style,
  loading,
  onTokenCreated,
  ...props
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [controllableValue, setControllableValue] =
    useControllableValue<string>(props);

  const [commitCreate, isCreating] =
    useMutation<DeploymentTokenInputCreateMutation>(graphql`
      mutation DeploymentTokenInputCreateMutation(
        $deploymentId: UUID!
        $expiresAt: DateTime
      ) {
        createDeploymentAccessToken(
          deploymentId: $deploymentId
          input: { expiresAt: $expiresAt }
        ) {
          token
          accessToken {
            fieldId
            expiresAt
          }
        }
      }
    `);

  const createToken = () => {
    if (!deploymentId) return;
    commitCreate({
      variables: {
        deploymentId,
        expiresAt: dayjs().add(NEW_TOKEN_LIFETIME_HOURS, 'hour').toISOString(),
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          logger.error(errors[0]);
          message.error(errors[0]?.message ?? t('dialog.ErrorOccurred'));
          return;
        }
        const created = response.createDeploymentAccessToken.token;
        setControllableValue(created);
        onTokenCreated?.(created);
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error, t('dialog.ErrorOccurred')));
      },
    });
  };

  return (
    <BAIFlex gap="xs" align="center">
      <BAITextInput
        type="password"
        aria-label={t('deployment.accessToken.Token')}
        placeholder={t('deployment.accessToken.Token')}
        autoComplete="off"
        value={controllableValue ?? ''}
        onChange={(v) => setControllableValue(v)}
        controlStyle={style}
        disabled={props.disabled || loading}
      />
      {deploymentId ? (
        <Button
          icon={<PlusIcon size="1em" />}
          variant="secondary"
          label={t('deployment.accessToken.Create')}
          isLoading={isCreating}
          isDisabled={props.disabled || loading}
          onClick={createToken}
        />
      ) : null}
    </BAIFlex>
  );
};

export default DeploymentTokenInput;
