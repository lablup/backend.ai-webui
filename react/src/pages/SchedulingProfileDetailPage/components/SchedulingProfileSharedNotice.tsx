/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingProfileSharedNoticeQuery } from '../../../__generated__/SchedulingProfileSharedNoticeQuery.graphql';
import { BAIAlert } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SHOWN_NAMES = 3;

const SchedulingProfileSharedNotice: React.FC<{
  schedulingProfileId: string;
}> = ({ schedulingProfileId }) => {
  'use memo';
  const { t } = useTranslation();
  const { schedulingProfile } =
    useLazyLoadQuery<SchedulingProfileSharedNoticeQuery>(
      graphql`
        query SchedulingProfileSharedNoticeQuery($id: UUID!, $limit: Int!) {
          schedulingProfile(id: $id) {
            resourceGroups(limit: $limit, orderBy: [{ name: ASC }]) {
              items {
                name
              }
              totalCount
            }
          }
        }
      `,
      { id: schedulingProfileId, limit: SHOWN_NAMES },
      { fetchPolicy: 'network-only' },
    );
  const resourceGroups = schedulingProfile?.resourceGroups;
  const count = resourceGroups?.totalCount ?? 0;
  const names = _.map(resourceGroups?.items, 'name');
  const rest = count - names.length;

  return (
    <BAIAlert
      type="info"
      showIcon
      title={
        count === 0
          ? t('schedulingProfile.NotUsedByResourceGroups')
          : t('schedulingProfile.AppliesToResourceGroups', {
              count,
              names:
                rest > 0
                  ? t('schedulingProfile.NamesAndMore', {
                      names: names.join(', '),
                      count: rest,
                    })
                  : names.join(', '),
            })
      }
    />
  );
};

export default SchedulingProfileSharedNotice;
