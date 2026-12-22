import { BAIArtifactDescriptionsFragment$key } from '../../__generated__/BAIArtifactDescriptionsFragment.graphql';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAILink from '../BAILink';
import BAIMetadataList from '../BAIMetadataList';
import BAIArtifactTypeToken from './BAIArtifactTypeToken';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { graphql, useFragment } from 'react-relay';

export interface BAIArtifactDescriptionsProps {
  artifactFrgmt: BAIArtifactDescriptionsFragment$key;
}

dayjs.extend(relativeTime);

const BAIArtifactDescriptions = ({
  artifactFrgmt,
}: BAIArtifactDescriptionsProps) => {
  const { t } = useBAIi18n();
  const artifact = useFragment<BAIArtifactDescriptionsFragment$key>(
    graphql`
      fragment BAIArtifactDescriptionsFragment on Artifact {
        name
        description
        source {
          name
          url
        }
        ...BAIArtifactTypeTokenFragment
      }
    `,
    artifactFrgmt,
  );

  return (
    <BAIMetadataList columns="multi">
      <MetadataListItem label={t('comp:BAIArtifactDescriptions.Name')}>
        {artifact.name}
      </MetadataListItem>
      <MetadataListItem label={t('comp:BAIArtifactDescriptions.Type')}>
        <BAIArtifactTypeToken artifactTypeFrgmt={artifact} />
      </MetadataListItem>
      <MetadataListItem label={t('comp:BAIArtifactDescriptions.Source')}>
        <BAILink to={artifact.source.url ?? ''} target="_blank">
          {artifact.source.name}
        </BAILink>
      </MetadataListItem>
      <MetadataListItem label={t('comp:BAIArtifactDescriptions.Description')}>
        {artifact.description ? (
          <Text as="p" display="block">
            {artifact.description}
          </Text>
        ) : (
          'N/A'
        )}
      </MetadataListItem>
    </BAIMetadataList>
  );
};

export default BAIArtifactDescriptions;
