import { BAIImportArtifactModalArtifactFragment$key } from '../../__generated__/BAIImportArtifactModalArtifactFragment.graphql';
import {
  BAIImportArtifactModalArtifactRevisionFragment$data,
  BAIImportArtifactModalArtifactRevisionFragment$key,
} from '../../__generated__/BAIImportArtifactModalArtifactRevisionFragment.graphql';
import { BAIImportArtifactModalImportArtifactsMutation } from '../../__generated__/BAIImportArtifactModalImportArtifactsMutation.graphql';
import { App } from '../../app-shim';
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
import { isArtifactRevisionImportable } from './artifactHelpers';
import { useTheme } from '@lablup/ui-common/theme';
import * as _ from 'lodash-es';
import { graphql, useFragment, useMutation } from 'react-relay';

type ArtifactRevision =
  NonNullable<BAIImportArtifactModalArtifactRevisionFragment$data>[number];

export type BAIImportArtifactModalArtifactFragmentKey =
  BAIImportArtifactModalArtifactFragment$key;
export type BAIImportArtifactModalArtifactRevisionFragmentKey =
  BAIImportArtifactModalArtifactRevisionFragment$key;

export interface BAIImportArtifactModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  selectedArtifactFrgmt: BAIImportArtifactModalArtifactFragment$key | null;
  selectedArtifactRevisionFrgmt: BAIImportArtifactModalArtifactRevisionFragment$key;
  onOk: (
    e: React.MouseEvent<HTMLElement>,
    tasks: {
      /** Relay `id` of the revision whose import was requested. */
      revisionId: string;
      version: string;
      artifact: {
        id: string;
        name: string;
      };
    }[],
  ) => void;
  onCancel: NonNullable<BAIModalProps['onCancel']>;
}

const BAIImportArtifactModal = ({
  selectedArtifactFrgmt,
  selectedArtifactRevisionFrgmt,
  onOk,
  onCancel,
  ...modalProps
}: BAIImportArtifactModalProps) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { token } = useTheme();
  const selectedArtifact =
    useFragment<BAIImportArtifactModalArtifactFragment$key>(
      graphql`
        fragment BAIImportArtifactModalArtifactFragment on Artifact {
          id @required(action: THROW)
          entityId
          name @required(action: THROW)
          ...BAIArtifactDescriptionsFragment
        }
      `,
      selectedArtifactFrgmt,
    );
  const selectedArtifactRevision =
    useFragment<BAIImportArtifactModalArtifactRevisionFragment$key>(
      graphql`
        fragment BAIImportArtifactModalArtifactRevisionFragment on ArtifactRevision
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

  const [importArtifacts, isInflightImportArtifacts] =
    useMutation<BAIImportArtifactModalImportArtifactsMutation>(graphql`
      mutation BAIImportArtifactModalImportArtifactsMutation(
        $input: PartialBulkImportArtifactRevisionInput!
      ) {
        partialBulkImportArtifactRevision(input: $input) {
          successes {
            id
            fieldId
            version
            ...BAIArtifactStatusBadgeFragment
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const filteredSelectedRevisions = selectedArtifactRevision.filter(
    (revision) => isArtifactRevisionImportable(revision),
  );
  const versionOf = new Map(
    selectedArtifactRevision.map((revision) => [
      revision.fieldId,
      revision.version,
    ]),
  );

  const columns: BAIColumnsType<ArtifactRevision> = [
    {
      title: t('comp:BAIImportArtifactModal.Version'),
      dataIndex: 'version',
      key: 'version',
      render: (version: string) => <BAIText monospace>{version}</BAIText>,
      width: '50%',
    },
    {
      title: t('comp:BAIImportArtifactModal.Size'),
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
        title={t('comp:BAIImportArtifactModal.PullVersion')}
        centered
        onOk={(e) => {
          importArtifacts({
            variables: {
              input: {
                items: filteredSelectedRevisions.map((revision) => ({
                  id: revision.fieldId,
                  input: {},
                })),
              },
            },
            onCompleted: (res, errors) => {
              if (errors && errors.length > 0) {
                errors.forEach((err) =>
                  message.error(
                    err.message ??
                      t('comp:BAIImportArtifactModal.FailedToPullVersions'),
                  ),
                );
                return;
              }
              const { successes, failed } =
                res.partialBulkImportArtifactRevision;
              failed.forEach((failure) => {
                message.error(
                  `${versionOf.get(failure.id) ?? failure.id}: ${failure.message}`,
                );
              });
              if (successes.length === 0) {
                if (failed.length === 0) {
                  message.error(
                    t('comp:BAIImportArtifactModal.FailedToPullVersions'),
                  );
                }
                return;
              }
              message.success(
                t('comp:BAIImportArtifactModal.SuccessFullyPulled', {
                  count: successes.length,
                }),
              );
              onOk(
                e,
                successes.map((revision) => ({
                  revisionId: revision.id,
                  version: revision.version,
                  artifact: {
                    id: selectedArtifact?.entityId ?? '',
                    name: selectedArtifact?.name ?? '',
                  },
                })),
              );
            },
            onError: (err) => {
              message.error(
                err.message ??
                  t('comp:BAIImportArtifactModal.FailedToPullVersions'),
              );
            },
          });
        }}
        onCancel={(e) => {
          onCancel(e);
        }}
        okText={t('comp:BAIImportArtifactModal.Pull')}
        cancelText={t('general.button.Cancel')}
        okButtonProps={{
          loading: isInflightImportArtifacts,
          disabled:
            isInflightImportArtifacts || _.isEmpty(filteredSelectedRevisions),
        }}
        {...modalProps}
      >
        <BAIFlex direction="column" gap="md" align="stretch">
          {filteredSelectedRevisions.length !==
            selectedArtifactRevision.length && (
            <BAIAlert
              icon={
                <BAIQuestionIconWithTooltip
                  title={t(
                    'comp:BAIImportArtifactModal.OnlySCANNEDVersionsCanBePulled',
                  )}
                  iconProps={{ style: { color: token('--color-info') } }}
                  style={{ marginRight: token('--spacing-2') }}
                />
              }
              showIcon
              title={t('comp:BAIImportArtifactModal.ExcludedVersions', {
                count:
                  selectedArtifactRevision.length -
                  filteredSelectedRevisions.length,
              })}
            />
          )}
          {selectedArtifact && (
            <BAIArtifactDescriptions artifactFrgmt={selectedArtifact} />
          )}
          <BAITable<ArtifactRevision>
            columns={filterOutEmpty(columns)}
            dataSource={filterOutNullAndUndefined(filteredSelectedRevisions)}
            pagination={{
              showSizeChanger: false,
            }}
          />
        </BAIFlex>
      </BAIModal>
    </BAIUnmountAfterClose>
  );
};

export default BAIImportArtifactModal;
