/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PresetIngressFrontendsAdminQuery } from '../__generated__/PresetIngressFrontendsAdminQuery.graphql';
import type { PresetIngressFrontendsProjectQuery } from '../__generated__/PresetIngressFrontendsProjectQuery.graphql';
import { Text } from '@lablup/ui-common/Text';
import { BAIFlex } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface PresetIngressFrontend {
  readonly targetPort?: number | null;
  readonly ingressGatewayGroupId: string;
  /** Known to a form that picked the group. */
  readonly name?: string;
  readonly purpose?: string;
}

interface PresetIngressFrontendsProps {
  /** `null` or `undefined` is not specified, an empty list is no address. */
  frontends: ReadonlyArray<PresetIngressFrontend> | null | undefined;
}

/** A group neither in `groups` nor named by its entry shows its id. */
export const PresetIngressFrontendList: React.FC<
  PresetIngressFrontendsProps & {
    groups:
      | ReadonlyArray<{
          readonly entityId: string;
          readonly name: string;
          readonly purpose: string;
        }>
      | undefined;
    /** Says that the purpose of a group shown by its id is not known. */
    showsUnknownPurpose?: boolean;
  }
> = ({ frontends, groups, showsUnknownPurpose }) => {
  'use memo';
  const { t } = useTranslation();

  if (!frontends) {
    return (
      <Text color="secondary">
        {t('adminDeploymentPreset.IngressFrontendsNotSet')}
      </Text>
    );
  }
  if (frontends.length === 0) {
    return <Text>{t('ingressGatewayGroup.NoAddress')}</Text>;
  }
  return (
    <BAIFlex direction="column" align="start" gap="xxs">
      {frontends.map((frontend) => {
        const { targetPort, ingressGatewayGroupId } = frontend;
        const group =
          groups?.find((g) => g.entityId === ingressGatewayGroupId) ??
          (frontend.name ? frontend : undefined);
        return (
          <Text
            key={`${ingressGatewayGroupId}:${targetPort}`}
            display="block"
            style={{ whiteSpace: 'normal' }}
          >
            {[
              group?.name ?? ingressGatewayGroupId,
              group
                ? group.purpose === 'PUBLIC'
                  ? t('ingressGatewayGroup.Public')
                  : t('ingressGatewayGroup.Authenticated')
                : showsUnknownPurpose && t('appAddress.PurposeUnknown'),
              targetPort != null &&
                t('appAddress.PortNumber', { port: targetPort }),
            ]
              .filter(Boolean)
              .join(', ')}
          </Text>
        );
      })}
    </BAIFlex>
  );
};

/** For superadmin screens. Every instance shares one read of the groups. */
export const AdminPresetIngressFrontends: React.FC<
  PresetIngressFrontendsProps
> = ({ frontends }) => {
  'use memo';
  const skip = !frontends?.length;
  const { adminIngressGatewayGroups } =
    useLazyLoadQuery<PresetIngressFrontendsAdminQuery>(
      graphql`
        query PresetIngressFrontendsAdminQuery($skip: Boolean!) {
          adminIngressGatewayGroups(limit: 100) @skip(if: $skip) {
            items {
              entityId
              name
              purpose
            }
          }
        }
      `,
      { skip },
      { fetchPolicy: skip ? 'store-only' : 'store-or-network' },
    );

  return (
    <PresetIngressFrontendList
      frontends={frontends}
      groups={adminIngressGatewayGroups?.items}
    />
  );
};

/** For screens of a project's members: the groups the project may use. */
export const ProjectPresetIngressFrontends: React.FC<
  PresetIngressFrontendsProps & { projectId: string | null | undefined }
> = ({ frontends, projectId }) => {
  'use memo';
  const skip = !projectId || !frontends?.length;
  const { project } = useLazyLoadQuery<PresetIngressFrontendsProjectQuery>(
    graphql`
      query PresetIngressFrontendsProjectQuery(
        $projectId: UUID!
        $skip: Boolean!
      ) {
        project(id: $projectId) @skip(if: $skip) {
          usableIngressGatewayGroups(limit: 100) {
            items {
              entityId
              name
              purpose
            }
          }
        }
      }
    `,
    { projectId: projectId ?? '', skip },
    { fetchPolicy: skip ? 'store-only' : 'store-or-network' },
  );

  return (
    <PresetIngressFrontendList
      frontends={frontends}
      groups={project?.usableIngressGatewayGroups.items}
    />
  );
};
