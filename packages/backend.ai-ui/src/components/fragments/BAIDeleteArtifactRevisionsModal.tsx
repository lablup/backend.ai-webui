import { BAIDeleteArtifactRevisionsModalArtifactFragment$key } from '../../__generated__/BAIDeleteArtifactRevisionsModalArtifactFragment.graphql';
import {
  BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$data,
  BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key,
} from '../../__generated__/BAIDeleteArtifactRevisionsModalArtifactRevisionFragment.graphql';
import { BAIDeleteArtifactRevisionsModalCleanupVersionMutation } from '../../__generated__/BAIDeleteArtifactRevisionsModalCleanupVersionMutation.graphql';
import { message } from '../../app-shim';
import {
  convertToDecimalUnit,
  filterOutEmpty,
  filterOutNullAndUndefined,
} from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIAlert from '../BAIAlert';
import BAIFlex from '../BAIFlex';
import BAIModal, { type BAIModalProps } from '../BAIModal';
import BAIQuestionIconWithTooltip from '../BAIQuestionIconWithTooltip';
import BAIText from '../BAIText';
import BAIUnmountAfterClose from '../BAIUnmountAfterClose';
import { BAIColumnsType, BAITable } from '../Table';
import BAIArtifactDescriptions from './BAIArtifactDescriptions';
import { isArtifactRevisionCleanable } from './artifactHelpers';
import { useTheme } from '@lablup/ui-common/theme';
import * as _ from 'lodash-es';
import { graphql, useFragment, useMutation } from 'react-relay';

type ArtifactRevision =
  NonNullable<BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$data>[number];

export type BAIDeleteArtifactRevisionsModalArtifactFragmentKey =
  BAIDeleteArtifactRevisionsModalArtifactFragment$key;

export type BAIDeleteArtifactRevisionsModalArtifactRevisionFragmentKey =
  BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key;

export interface BAIDeleteArtifactRevisionsModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  selectedArtifactFrgmt: BAIDeleteArtifactRevisionsModalArtifactFragment$key | null;
  selectedArtifactRevisionFrgmt: BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key;
  onOk: (e: React.MouseEvent<HTMLElement>) => void;
  onCancel: NonNullable<BAIModalProps['onCancel']>;
}

const BAIDeleteArtifactRevisionsModal = ({
  selectedArtifactFrgmt,
  selectedArtifactRevisionFrgmt,
  onOk,
  onCancel,
  ...modalProps
}: BAIDeleteArtifactRevisionsModalProps) => {
  const { t } = useBAIi18n();
  const { token } = useTheme();

  const [cleanupVersion, isInflightCleanupVersion] =
    useMutation<BAIDeleteArtifactRevisionsModalCleanupVersionMutation>(graphql`
      mutation BAIDeleteArtifactRevisionsModalCleanupVersionMutation(
        $input: PartialBulkCleanupArtifactRevisionInput!
      ) {
        partialBulkCleanupArtifactRevision(input: $input) {
          successes {
            id
            ...BAIArtifactStatusBadgeFragment
          }
          failed {
            id
            message
          }
        }
      }
    `);
  const selectedArtifact =
    useFragment<BAIDeleteArtifactRevisionsModalArtifactFragment$key>(
      graphql`
        fragment BAIDeleteArtifactRevisionsModalArtifactFragment on Artifact {
          id
          ...BAIArtifactDescriptionsFragment
        }
      `,
      selectedArtifactFrgmt,
    );

  const selectedArtifactRevision =
    useFragment<BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key>(
      graphql`
        fragment BAIDeleteArtifactRevisionsModalArtifactRevisionFragment on ArtifactRevision
        @relay(plural: true) {
          id
          fieldId
          version
          sizeBytes
          state
          desiredState
        }
      `,
      selectedArtifactRevisionFrgmt,
    );

  const filteredSelectedRevisions = selectedArtifactRevision.filter(
    (revision) => isArtifactRevisionCleanable(revision),
  );
  const versionOf = new Map(
    selectedArtifactRevision.map((revision) => [
      revision.fieldId,
      revision.version,
    ]),
  );

  const columns: BAIColumnsType<ArtifactRevision> = [
    {
      title: t('comp:BAIDeleteArtifactModal.Version'),
      dataIndex: 'version',
      key: 'version',
      render: (version: string) => <BAIText monospace>{version}</BAIText>,
      width: '50%',
    },
    {
      title: t('comp:BAIDeleteArtifactModal.Size'),
      dataIndex: 'sizeBytes',
      key: 'sizeBytes',
      render: (size: number | null) => (
        <BAIText monospace>
          {size ? convertToDecimalUnit(size, 'auto')?.displayValue : 'N/A'}
        </BAIText>
      ),
    },
  ];
  return (
    <BAIUnmountAfterClose>
      <BAIModal
        title={t('comp:BAIDeleteArtifactModal.RemoveVersions')}
        centered
        onOk={(e) => {
          cleanupVersion({
            variables: {
              input: {
                ids: filteredSelectedRevisions.map(
                  (revision) => revision.fieldId,
                ),
              },
            },
            onCompleted: (res, errors) => {
              if (errors && errors.length > 0) {
                errors.forEach((err) => {
                  message.error(
                    err.message ??
                      t('comp:BAIDeleteArtifactModal.FailedToRemoveVersions'),
                  );
                });
                return;
              }
              const { successes, failed } =
                res.partialBulkCleanupArtifactRevision;
              failed.forEach((failure) => {
                message.error(
                  `${versionOf.get(failure.id) ?? failure.id}: ${failure.message}`,
                );
              });
              if (successes.length > 0) {
                message.success(
                  t('comp:BAIDeleteArtifactModal.SuccessFullyRemoved', {
                    count: successes.length,
                  }),
                );
              }
              if (failed.length > 0 && successes.length === 0) {
                return;
              }
              onOk(e);
            },
            onError: (err) => {
              message.error(
                err.message ??
                  t('comp:BAIDeleteArtifactModal.FailedToRemoveVersions'),
              );
            },
          });
        }}
        onCancel={(e) => {
          onCancel(e);
        }}
        okText={t('general.button.Remove')}
        cancelText={t('general.button.Cancel')}
        okButtonProps={{
          danger: true,
          loading: isInflightCleanupVersion,
          disabled:
            _.isEmpty(filteredSelectedRevisions) || isInflightCleanupVersion,
        }}
        {...modalProps}
      >
        <BAIFlex direction="column" gap={'sm'} align="stretch">
          {filteredSelectedRevisions.length !==
          selectedArtifactRevision.length ? (
            <BAIAlert
              icon={
                <BAIQuestionIconWithTooltip
                  title={t(
                    'comp:BAIDeleteArtifactModal.OnlyCleanableVersionsCanBeRemoved',
                  )}
                  iconProps={{ style: { color: token('--color-info') } }}
                  style={{ marginRight: token('--spacing-2') }}
                />
              }
              showIcon
              title={t('comp:BAIDeleteArtifactModal.ExcludedVersions', {
                count:
                  selectedArtifactRevision.length -
                  filteredSelectedRevisions.length,
              })}
            />
          ) : null}
          {selectedArtifact && (
            <BAIArtifactDescriptions artifactFrgmt={selectedArtifact} />
          )}
          <BAITable<ArtifactRevision>
            columns={filterOutEmpty(columns)}
            dataSource={filterOutNullAndUndefined(selectedArtifactRevision)}
            pagination={{
              showSizeChanger: false,
            }}
          />
        </BAIFlex>
      </BAIModal>
    </BAIUnmountAfterClose>
  );
};

export default BAIDeleteArtifactRevisionsModal;
