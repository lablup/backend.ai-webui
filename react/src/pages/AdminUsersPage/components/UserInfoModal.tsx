/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserInfoModalFragment$key } from '../../../__generated__/UserInfoModalFragment.graphql';
import { useTOTPSupported } from '../../../hooks/backendai';
import { Spinner } from '@lablup/ui-common/Spinner';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIMetadataListItem,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIIconWithTooltip,
  BAIMetadataList,
  BAIModal,
  BAIModalProps,
  useIsLabelableEntityType,
  BAISkeleton,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { TriangleAlert } from 'lucide-react';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface Props extends BAIModalProps {
  userInfoFrgmt: UserInfoModalFragment$key | null | undefined;
  onRequestClose: () => void;
}

const UserInfoModal: React.FC<Props> = ({
  userInfoFrgmt,
  onRequestClose,
  ...baiModalProps
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const isLabelable = useIsLabelableEntityType('user');

  const { isTOTPSupported, isLoading: isLoadingManagerSupportingTOTP } =
    useTOTPSupported();

  const user = useFragment(
    graphql`
      fragment UserInfoModalFragment on UserV2 {
        entityId
        basicInfo {
          email
          username
          fullName
          description
        }
        status {
          status
          needPasswordChange
        }
        security {
          totpActivated
            @skipOnClient(if: $isNotSupportTotp)
            @skip(if: $isNotSupportTotp)
          sudoSessionEnabled
        }
        organization {
          domainName
          role
          resourcePolicy
          mainAccessKey
        }
        projects(limit: 1000) {
          edges {
            node {
              id
              basicInfo {
                name
              }
            }
          }
        }
      }
    `,
    userInfoFrgmt ?? null,
  );

  // PILOT-DECISION: antd Descriptions `size="small"`, the responsive
  // `column` breakpoint map (all forced to 1), and `labelStyle` have no
  // MetadataList destination — MetadataList's single-column defaults already
  // match (defaults-first / simplicity policy); `label={{ width: '50%' }}`
  // reproduces the label column width.
  return (
    <BAIModal
      centered
      title={t('credential.UserDetail')}
      footer={null}
      onCancel={onRequestClose}
      {...baiModalProps}
    >
      <BAIMetadataList
        title={t('credential.Information')}
        label={{ position: 'start', width: '50%' }}
      >
        <BAIMetadataListItem label={t('credential.UserID')}>
          {user?.basicInfo.email}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.Description')}>
          {user?.basicInfo.description}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.UserName')}>
          {user?.basicInfo.username}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.FullName')}>
          {user?.basicInfo.fullName}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.MainAccessKey')}>
          {user?.organization.mainAccessKey}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.DescActiveUser')}>
          {user?.status.status === 'ACTIVE' ? t('button.Yes') : t('button.No')}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.DescRequirePasswordChange')}>
          {user?.status.needPasswordChange ? t('button.Yes') : t('button.No')}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.EnableSudoSession')}>
          {user?.security.sudoSessionEnabled ? t('button.Yes') : t('button.No')}
        </BAIMetadataListItem>
        {isTOTPSupported && (
          <BAIMetadataListItem label={t('webui.menu.TotpActivated')}>
            {/* PILOT-DECISION: antd `Spin spinning` overlays a dimmed
                spinner on top of existing content; Astryx `Spinner` has no
                wrap/overlay mode, so the loading state replaces the value
                outright instead of dimming it. */}
            {isLoadingManagerSupportingTOTP ? (
              <Spinner size="sm" />
            ) : user?.security.totpActivated ? (
              t('button.Yes')
            ) : (
              t('button.No')
            )}
          </BAIMetadataListItem>
        )}
        {isLabelable && user && (
          <BAIMetadataListItem label={t('entityLabel.Labels')}>
            <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
              <BAIEntityLabelTargetCell
                entityType="user"
                entityId={user.entityId}
                name={user.basicInfo.email}
              />
            </Suspense>
          </BAIMetadataListItem>
        )}
      </BAIMetadataList>
      <BAIMetadataList
        title={t('credential.Association')}
        label={{ position: 'start', width: '50%' }}
      >
        <BAIMetadataListItem label={t('credential.Role')}>
          {user?.organization.role}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.Domain')}>
          {user?.organization.domainName}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.ResourcePolicy')}>
          {user?.organization.resourcePolicy}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('credential.ProjectAndGroup')}>
          {user && !user.projects ? (
            <BAIIconWithTooltip
              content={t('credential.FailedToLoadProjects')}
              icon={
                <TriangleAlert
                  style={{ color: token('--color-error') }}
                  size="1em"
                />
              }
            />
          ) : (
            <BAIFlex gap="xs" wrap="wrap">
              {_.map(user?.projects?.edges, (edge) => {
                return (
                  <Token
                    key={edge?.node?.id}
                    label={edge?.node?.basicInfo.name}
                  />
                );
              })}
            </BAIFlex>
          )}
        </BAIMetadataListItem>
      </BAIMetadataList>
    </BAIModal>
  );
};

export default UserInfoModal;
