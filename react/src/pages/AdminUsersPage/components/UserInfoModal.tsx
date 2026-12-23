/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserInfoModalFragment$key } from '../../../__generated__/UserInfoModalFragment.graphql';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIMetadataList,
  BAIModal,
  BAIModalProps,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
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
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('user');

  const user = useFragment(
    graphql`
      fragment UserInfoModalFragment on User {
        entityId
        email
        username
        fullName
        description
        role
        isActive
        state
        desiredState
        totp {
          activated
        }
        password {
          changeRequired
        }
        domain {
          name
        }
        resourcePolicy {
          name
          allowSudo
        }
        storagePolicy {
          name
        }
        projects(limit: 100) {
          items {
            id
            name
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
        <MetadataListItem label={t('credential.UserID')}>
          {user?.email}
        </MetadataListItem>
        <MetadataListItem label={t('credential.Description')}>
          {user?.description}
        </MetadataListItem>
        <MetadataListItem label={t('credential.UserName')}>
          {user?.username}
        </MetadataListItem>
        <MetadataListItem label={t('credential.FullName')}>
          {user?.fullName}
        </MetadataListItem>
        <MetadataListItem label={t('credential.UserStatus')}>
          {user?.state === 'PURGING' || user?.desiredState != null
            ? t('general.Deleting')
            : user?.state === 'DELETED'
              ? t('credential.Deleted')
              : user?.isActive
                ? t('general.Active')
                : t('general.Inactive')}
        </MetadataListItem>
        <MetadataListItem label={t('credential.DescRequirePasswordChange')}>
          {user?.password?.changeRequired ? t('button.Yes') : t('button.No')}
        </MetadataListItem>
        {/* Sudo is a permission of the resource policy of the user. */}
        <MetadataListItem label={t('credential.EnableSudoSession')}>
          {user?.resourcePolicy?.allowSudo ? t('button.Yes') : t('button.No')}
          {user?.resourcePolicy?.name && ` (${user.resourcePolicy.name})`}
        </MetadataListItem>
        <MetadataListItem label={t('webui.menu.TotpActivated')}>
          {user?.totp.activated ? t('button.Yes') : t('button.No')}
        </MetadataListItem>
        {isLabelable && user && (
          <MetadataListItem label={t('entityLabel.Labels')}>
            <BAIEntityLabelTargetCell
              entityType="user"
              entityId={user.entityId}
              name={user.email}
            />
          </MetadataListItem>
        )}
      </BAIMetadataList>
      <BAIMetadataList
        title={t('credential.Association')}
        label={{ position: 'start', width: '50%' }}
      >
        <MetadataListItem label={t('credential.Role')}>
          {user?.role}
        </MetadataListItem>
        <MetadataListItem label={t('credential.Domain')}>
          {user?.domain?.name}
        </MetadataListItem>
        <MetadataListItem label={t('credential.ResourcePolicy')}>
          {user?.resourcePolicy?.name}
        </MetadataListItem>
        <MetadataListItem label={t('credential.StoragePolicy')}>
          {user?.storagePolicy?.name}
        </MetadataListItem>
        <MetadataListItem label={t('credential.ProjectAndGroup')}>
          <BAIFlex gap="xs" wrap="wrap">
            {_.map(user?.projects?.items, (project) => {
              return <Token key={project.id} label={project.name} />;
            })}
          </BAIFlex>
        </MetadataListItem>
      </BAIMetadataList>
    </BAIModal>
  );
};

export default UserInfoModal;
