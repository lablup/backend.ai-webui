/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../hooks';
import { useTanQuery } from '../../hooks/reactQueryAlias';
import DescriptionLabel from './components/DescriptionLabel';
import { Grid } from '@lablup/ui-common/Grid';
import { Icon } from '@lablup/ui-common/Icon';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIMetadataListItem,
  BAICard,
  BAIDoubleToken,
  BAIFlex,
  BAIMetadataList,
  BAISkeleton,
} from 'backend.ai-ui';
import { Check, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface InformationPageProps {}
const InformationPage: React.FC<InformationPageProps> = () => {
  'use memo';
  const { t } = useTranslation();

  const baiClient = useSuspendedBackendaiClient();

  let { data: licenseInfo, isLoading: isLoadingLicenseInfo } = useTanQuery<{
    valid: boolean;
    type: string;
    licensee: string;
    key: string;
    expiration: string;
  }>({
    queryKey: ['licenseInfo'],
    queryFn: () => {
      return baiClient.enterprise.getLicense();
    },
    // for to render even this fail query failed
  });

  if (!licenseInfo) {
    licenseInfo = {
      valid: false,
      type: t('information.CannotRead'),
      licensee: t('information.CannotRead'),
      key: t('information.CannotRead'),
      expiration: t('information.CannotRead'),
    };
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="lg">
      <Grid columns={{ minWidth: 360, max: 2 }} gap={4}>
        <BAICard>
          <BAIMetadataList title={t('information.Core')}>
            <BAIMetadataListItem label={t('information.ManagerVersion')}>
              <BAIFlex direction="column" gap="xxs" align="start">
                Backend.AI {baiClient.managerVersion}
                <BAIDoubleToken
                  values={[
                    t('information.Installation'),
                    baiClient.managerVersion,
                  ]}
                />
              </BAIFlex>
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('information.APIVersion')}>
              {baiClient.apiVersion}
            </BAIMetadataListItem>
          </BAIMetadataList>
        </BAICard>
        <BAICard>
          <BAIMetadataList title={t('information.Security')}>
            <BAIMetadataListItem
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
            </BAIMetadataListItem>
            <BAIMetadataListItem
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
            </BAIMetadataListItem>
          </BAIMetadataList>
        </BAICard>
      </Grid>

      <BAICard>
        <BAIMetadataList title={t('information.Component')}>
          <BAIMetadataListItem
            label={t('information.DockerVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescDockerVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('information.PostgreSQLVersion')}
            icon={
              <DescriptionLabel
                subtitle={t('information.DescPostgreSQLVersion')}
              />
            }
          >
            <Token label={t('information.Compatible')} />
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('information.ETCDVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescETCDVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('information.RedisVersion')}
            icon={
              <DescriptionLabel subtitle={t('information.DescRedisVersion')} />
            }
          >
            <Token label={t('information.Compatible')} />
          </BAIMetadataListItem>
        </BAIMetadataList>
      </BAICard>
      <BAICard>
        <BAIMetadataList title={t('information.License')}>
          {!isLoadingLicenseInfo && (
            <>
              <BAIMetadataListItem
                label={t('information.IsLicenseValid')}
                icon={
                  <DescriptionLabel
                    subtitle={t('information.DescIsLicenseValid')}
                  />
                }
              >
                {licenseInfo.valid ? (
                  <Icon
                    icon={Check}
                    label={t('information.IsLicenseValid')}
                    size="sm"
                  />
                ) : (
                  <Icon
                    icon={TriangleAlert}
                    label={t('information.IsLicenseValid')}
                    color="warning"
                    size="sm"
                  />
                )}
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('information.LicenseType')}
                icon={
                  <DescriptionLabel
                    subtitle={t('information.DescLicenseType')}
                  />
                }
              >
                <Token
                  label={
                    licenseInfo.type === 'fixed'
                      ? t('information.FixedLicense')
                      : t('information.DynamicLicense')
                  }
                />
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('information.Licensee')}
                icon={
                  <DescriptionLabel subtitle={t('information.DescLicensee')} />
                }
              >
                <Token label={licenseInfo.licensee} />
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('information.LicenseKey')}
                icon={
                  <DescriptionLabel
                    subtitle={t('information.DescLicenseKey')}
                  />
                }
              >
                <Token label={licenseInfo.key} />
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('information.Expiration')}
                icon={
                  <DescriptionLabel
                    subtitle={t('information.DescExpiration')}
                  />
                }
              >
                <Token label={licenseInfo.expiration} />
              </BAIMetadataListItem>
            </>
          )}
        </BAIMetadataList>
        {isLoadingLicenseInfo && <BAISkeleton rows={5} hasTitle={false} />}
      </BAICard>
    </BAIFlex>
  );
};

export default InformationPage;
