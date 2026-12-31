/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIFormItem from '../../../components/BAIFormItem';
import { Form } from '../../../form-engine';
import { formatPorts } from '../../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import {
  addressUrl,
  SUBDOMAIN_PATTERN,
} from '../../AppAddressDetailPage/helper/address';
import { HTTPS_DEFAULT_PORT } from '../../AppAddressDetailPage/helper/ports';
import IngressGatewayGroupField from '../../DeploymentDetailPage/components/IngressGatewayGroupField';
import {
  type DefaultIngressGatewayGroups,
  hasAddressProtocol,
  type PortAccess,
  type PortAccessValue,
  resolvePortAccess,
} from '../helper/portAccess';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIFlex,
  BAINumberInput,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAIText,
  BAITextInput,
} from 'backend.ai-ui';
import { uniq } from 'lodash-es';
import { useTranslation } from 'react-i18next';

interface DeploymentPortAccessFieldProps {
  projectId: string;
  /** The `Form.Item` name of the `PortAccessValue`, within its `Form.List`. */
  name: Array<string | number>;
  /** The same value's path from the root of the form. */
  path: Array<string | number>;
  port?: number;
  protocol?: string;
  defaultAccess: PortAccess;
  groups: DefaultIngressGatewayGroups;
}

/** Who reaches one port of a deployment being created, and at which address. */
const DeploymentPortAccessField: React.FC<DeploymentPortAccessFieldProps> = ({
  projectId,
  name,
  path,
  port,
  protocol,
  defaultAccess,
  groups,
}) => {
  'use memo';
  const { t } = useTranslation();
  const form = Form.useFormInstance();
  const title = `${port ?? '-'}, ${protocol}`;
  // A refusal is about the values sent: it goes once one of them changes.
  const clearRefusal = (...keys: string[]) => {
    form.setFields(keys.map((key) => ({ name: [...path, key], errors: [] })));
    form.setFieldValue([...path, 'refusal'], undefined);
  };

  if (!hasAddressProtocol(protocol)) {
    return (
      <BAIFlex direction="column" align="stretch" gap="xxs">
        <BAIText strong>{title}</BAIText>
        <BAIText type="secondary">
          {t('appAddress.ProtocolHasNoAddress', { protocol })}
        </BAIText>
      </BAIFlex>
    );
  }

  return (
    <Form.Item noStyle shouldUpdate>
      {({ getFieldValue }) => {
        const value: PortAccessValue | undefined = getFieldValue(path);
        const { access, group } = resolvePortAccess(
          value,
          defaultAccess,
          groups,
        );
        // Unread groups leave the server's default, and none, to choose from.
        const isUnreadable = groups.status === 'unreadable';
        const canSignIn =
          !!groups.AUTHENTICATED ||
          (isUnreadable && defaultAccess === 'AUTHENTICATED');
        const subdomain = value?.subdomain;
        return (
          <BAIFlex direction="column" align="stretch" gap="xxs">
            <BAIText strong>{title}</BAIText>
            <BAISegmentedControl
              aria-label={`${t('appAddress.Access')} ${title}`}
              value={access}
              onChange={(next) => {
                form.setFieldValue([...path, 'access'], next);
                // A group of the other purpose does not carry over.
                form.setFieldValue([...path, 'group'], undefined);
                clearRefusal('group', 'subdomain', 'port');
              }}
            >
              <BAISegmentedControlItem
                value="AUTHENTICATED"
                label={t('ingressGatewayGroup.Authenticated')}
                isDisabled={!canSignIn}
              />
              <BAISegmentedControlItem
                value="PUBLIC"
                label={t('ingressGatewayGroup.Public')}
                isDisabled={!groups.PUBLIC}
              />
              <BAISegmentedControlItem
                value="NONE"
                label={t('appAddress.NoAddress')}
              />
            </BAISegmentedControl>
            {isUnreadable ? (
              <BAIText type="danger">
                {t('appAddress.GroupsUnreadable')}
              </BAIText>
            ) : null}
            {groups.status === 'loaded' && !groups.AUTHENTICATED ? (
              <BAIText type="secondary">
                {t('appAddress.NoAuthenticatedGroup')}
              </BAIText>
            ) : null}
            {groups.status === 'loaded' && !groups.PUBLIC ? (
              <BAIText type="secondary">
                {t('appAddress.NoPublicGroup')}
              </BAIText>
            ) : null}
            {value?.isDetailed && access !== 'NONE' ? (
              <>
                <BAIFormItem
                  name={[...name, 'group']}
                  label={t('ingressGatewayGroup.IngressGatewayGroup')}
                  required
                  getValueProps={() => ({ value: group })}
                  extra={t(
                    access === 'PUBLIC'
                      ? 'appAddress.PublicGroupsOnly'
                      : 'appAddress.AuthenticatedGroupsOnly',
                  )}
                >
                  <IngressGatewayGroupField
                    projectId={projectId}
                    purpose={access}
                    // A name and a port are in use within a group.
                    onChange={() => clearRefusal('group', 'subdomain', 'port')}
                  />
                </BAIFormItem>
                <BAIFormItem
                  name={[...name, 'subdomain']}
                  label={t('appAddress.AddressName')}
                  rules={[
                    {
                      pattern: SUBDOMAIN_PATTERN,
                      message: t('appAddress.NameInvalid'),
                    },
                  ]}
                >
                  <BAITextInput
                    aria-label={t('appAddress.AddressName')}
                    placeholder={t('appAddress.NameAssigned')}
                    onChange={() => clearRefusal('subdomain')}
                  />
                </BAIFormItem>
                <BAIFormItem
                  name={[...name, 'port']}
                  label={t('appAddress.Port')}
                  extra={
                    group
                      ? t('appAddress.PortHelp', {
                          ports: formatPorts(
                            uniq([HTTPS_DEFAULT_PORT, ...group.httpsPorts]),
                          ),
                        })
                      : undefined
                  }
                >
                  <BAINumberInput
                    aria-label={t('appAddress.Port')}
                    placeholder={t('appAddress.PortDefault')}
                    min={1}
                    max={65535}
                    isIntegerOnly
                    onChange={() => clearRefusal('port')}
                  />
                </BAIFormItem>
                {value.port ? (
                  <BAIFormItem
                    name={[...name, 'portEnforcement']}
                    label={t('appAddress.WhenPortTaken')}
                    getValueProps={(enforcement) => ({
                      value: enforcement ?? 'STRICT',
                    })}
                  >
                    <BAISegmentedControl onChange={() => clearRefusal('port')}>
                      <BAISegmentedControlItem
                        value="STRICT"
                        label={t('appAddress.DoNotCreate')}
                      />
                      <BAISegmentedControlItem
                        value="PREFERRED"
                        label={t('appAddress.AssignAnotherPort')}
                      />
                    </BAISegmentedControl>
                  </BAIFormItem>
                ) : null}
              </>
            ) : (
              <>
                <BAIText type="secondary" size="sm">
                  {access === 'AUTHENTICATED'
                    ? t('appAddress.SignInAccess')
                    : access === 'PUBLIC'
                      ? t('appAddress.PublicNotice')
                      : t('appAddress.NoAddressNotice')}
                </BAIText>
                {access !== 'NONE' ? (
                  <BAIFlex justify="between" gap="sm" wrap="wrap">
                    <BAIText>
                      {group?.wildcardDomain
                        ? addressUrl(
                            subdomain || t('appAddress.AutomaticName'),
                            group.wildcardDomain,
                            value?.port,
                          )
                        : null}
                    </BAIText>
                    {isUnreadable ? null : (
                      <Button
                        variant="ghost"
                        size="sm"
                        label={t('appAddress.DetailedSettings')}
                        onClick={() =>
                          form.setFieldValue([...path, 'isDetailed'], true)
                        }
                      />
                    )}
                  </BAIFlex>
                ) : null}
              </>
            )}
            {value?.refusal && access !== 'NONE' ? (
              <BAIText type="danger">{value.refusal}</BAIText>
            ) : null}
          </BAIFlex>
        );
      }}
    </Form.Item>
  );
};

export default DeploymentPortAccessField;
