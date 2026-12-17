/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../hooks';
import DescriptionLabel from './components/DescriptionLabel';
import { Grid } from '@lablup/ui-common/Grid';
import { Icon } from '@lablup/ui-common/Icon';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import {
  BAICard,
  BAIDoubleToken,
  BAIFlex,
  BAIMetadataList,
} from 'backend.ai-ui';
import { Check, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface InformationPageProps {}
const InformationPage: React.FC<InformationPageProps> = () => {
  'use memo';
  const { t } = useTranslation();

  const baiClient = useSuspendedBackendaiClient();

  return (
    <BAIFlex direction="column" align="stretch" gap="lg">
      <Grid columns={{ minWidth: 360, max: 2 }} gap={4}>
        <BAICard>
          <BAIMetadataList title={t('information.Core')}>
            <MetadataListItem label={t('information.ManagerVersion')}>
              <BAIFlex direction="column" gap="xxs" align="start">
                Backend.AI {baiClient.managerVersion ?? '-'}
                <BAIDoubleToken
                  values={[
                    t('information.Installation'),
                    baiClient.managerVersion,
                  ]}
                />
              </BAIFlex>
            </MetadataListItem>
            <MetadataListItem label={t('information.APIVersion')}>
              {baiClient.apiVersion ?? '-'}
            </MetadataListItem>
          </BAIMetadataList>
        </BAICard>
        <BAICard>
          <BAIMetadataList title={t('information.Security')}>
            <MetadataListItem
              label={t('information.DefaultAdministratorAccountChanged')}
              icon={
                <DescriptionLabel
                  subtitle={t(
                    'information.DescDefaultAdministratorAccountChanged',
                  )}
                />
              }
            >
              {/* TODO: accountChanged  */}
              {true ? (
                <Icon icon={Check} label="Yes" size="sm" />
              ) : (
                <Icon
                  icon={TriangleAlert}
                  label="No"
                  color="warning"
                  size="sm"
                />
              )}
            </MetadataListItem>
            <MetadataListItem
              label={t('information.UsesSSL')}
              icon={
                <DescriptionLabel subtitle={t('information.DescUsesSSL')} />
              }
            >
              {baiClient?._config.endpoint.startsWith('https:') ? (
                <Icon icon={Check} label="Yes" size="sm" />
              ) : (
                <Icon
                  icon={TriangleAlert}
                  label="No"
                  color="warning"
                  size="sm"
                />
              )}
            </MetadataListItem>
          </BAIMetadataList>
        </BAICard>
      </Grid>

      <BAICard>
        <BAIMetadataList title={t('information.Component')}>
          <MetadataListItem
            label={t('information.DockerVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescDockerVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </MetadataListItem>
          <MetadataListItem
            label={t('information.PostgreSQLVersion')}
            icon={
              <DescriptionLabel
                subtitle={t('information.DescPostgreSQLVersion')}
              />
            }
          >
            <Token label={t('information.Compatible')} />
          </MetadataListItem>
          <MetadataListItem
            label={t('information.ETCDVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescETCDVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </MetadataListItem>
          <MetadataListItem
            label={t('information.RedisVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescRedisVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>
    </BAIFlex>
  );
};

export default InformationPage;
