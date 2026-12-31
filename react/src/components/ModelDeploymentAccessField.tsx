/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../form-engine';
import {
  type DefaultIngressGatewayGroups,
  defaultPortAccess,
  hasChosenAccess,
  type PortAccessValue,
  resolvePortAccess,
} from '../helper/portAccess';
import { usePresetDeploymentAccess } from '../hooks/usePresetDeploymentAccess';
import BAIFormItem from './BAIFormItem';
import DeploymentPortAccessField from './DeploymentPortAccessField';
import { PresetIngressFrontendList } from './PresetIngressFrontends';
import { Button } from '@lablup/ui-common/Button';
import { BAIFlex, BAINumberInput, BAISkeleton, BAIText } from 'backend.ai-ui';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/** What the revision being entered tells about the address of the deployment. */
export interface ModelDeploymentAccessSource {
  /** The chosen preset; unset in a revision entered by hand. */
  presetId?: string;
  /** The runtime of a revision entered by hand. */
  runtimeVariantId?: string;
  /** The port the revision entered by hand names. */
  port?: number;
}

/** The address value of the form, with the port that takes the requests. */
export type ModelAccessValue = PortAccessValue & {
  targetPort?: number | null;
  isPortEdited?: boolean;
};

interface ModelDeploymentAccessFieldProps extends ModelDeploymentAccessSource {
  projectId: string;
  groups: DefaultIngressGatewayGroups;
}

/** A new model deployment has one address, and its port may not be known. */
const HTTP_ROW = [{ protocol: 'HTTP' }];

/** Who reaches a new model deployment, under the form's `address`. */
const ModelDeploymentAccessField: React.FC<ModelDeploymentAccessFieldProps> = ({
  projectId,
  groups,
  presetId,
  runtimeVariantId,
  port,
}) => {
  'use memo';
  const { t } = useTranslation();
  const form = Form.useFormInstance();
  const preset = usePresetDeploymentAccess(
    projectId,
    presetId,
    runtimeVariantId,
  );
  const knownPort = port ?? preset.port;
  const defaultAccess = defaultPortAccess(HTTP_ROW, 0, groups);

  // A port the user has not typed follows what is known.
  useEffect(() => {
    if (!form.getFieldValue(['address', 'isPortEdited'])) {
      form.setFieldValue(['address', 'targetPort'], knownPort);
    }
  }, [form, knownPort]);

  const frontends = presetId ? preset.frontends : undefined;
  const inherited = !presetId ? undefined : preset.status === 'loading' ? (
    <BAISkeleton rows={1} />
  ) : preset.status === 'unreadable' ? (
    <BAIText type="danger">{t('appAddress.PresetAccessUnreadable')}</BAIText>
  ) : frontends ? (
    <BAIFlex direction="column" align="start" gap="xxs">
      <BAIText type="secondary" size="sm">
        {t('appAddress.PresetValue')}
      </BAIText>
      <PresetIngressFrontendList
        frontends={frontends}
        groups={preset.groups}
        showsUnknownPurpose
      />
      {frontends.some((frontend) =>
        preset.groups?.some(
          (group) =>
            group.entityId === frontend.ingressGatewayGroupId &&
            group.purpose === 'PUBLIC',
        ),
      ) ? (
        <BAIText type="secondary" size="sm">
          {t('appAddress.PublicNotice')}
        </BAIText>
      ) : null}
    </BAIFlex>
  ) : undefined;

  return (
    <Form.Item noStyle shouldUpdate>
      {({ getFieldValue }) => {
        const value: ModelAccessValue | undefined = getFieldValue('address');
        const isChosen = hasChosenAccess(value);
        const { access } = resolvePortAccess(value, defaultAccess, groups);
        return (
          <BAIFlex direction="column" align="stretch" gap="xs">
            <DeploymentPortAccessField
              projectId={projectId}
              name={['address']}
              path={['address']}
              protocol="HTTP"
              label={t('appAddress.Access')}
              defaultAccess={defaultAccess}
              groups={groups}
              inherited={inherited}
            />
            {isChosen && access !== 'NONE' ? (
              <BAIFormItem
                name={['address', 'targetPort']}
                label={t('appAddress.TargetPort')}
                rules={[
                  { required: true, message: t('deployment.PortRequired') },
                  {
                    type: 'number',
                    min: 1,
                    max: 65535,
                    message: t('deployment.PortRange'),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('appAddress.TargetPort')}
                  isIntegerOnly
                  onChange={() => {
                    form.setFieldValue(['address', 'isPortEdited'], true);
                    form.setFieldValue(['address', 'refusal'], undefined);
                  }}
                />
              </BAIFormItem>
            ) : null}
            {isChosen ? (
              <BAIFlex justify="start">
                <Button
                  variant="ghost"
                  size="sm"
                  label={t(
                    inherited
                      ? 'appAddress.UsePresetValue'
                      : 'appAddress.UseDefaultValue',
                  )}
                  onClick={() =>
                    form.setFieldValue('address', { targetPort: knownPort })
                  }
                />
              </BAIFlex>
            ) : null}
          </BAIFlex>
        );
      }}
    </Form.Item>
  );
};

export default ModelDeploymentAccessField;
