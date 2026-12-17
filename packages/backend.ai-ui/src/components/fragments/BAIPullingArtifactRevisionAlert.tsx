/*
 to-astryx W2-D: antd `Alert` -> `BAIAlert` and antd `Button` -> `BAIButton`.
 Both BUI wrappers were rewritten onto Astryx `Banner` / `Button` in wave 1
 while keeping their antd-shaped prop surfaces, so `type`, `showIcon`, `title`,
 `action` and the button's `type="text"` all keep their meaning here.
 `showIcon` is now a no-op — `Banner` always shows its status icon (p3-a).
*/
import { BAIPullingArtifactRevisionAlertCancelMutation } from '../../__generated__/BAIPullingArtifactRevisionAlertCancelMutation.graphql';
import { BAIPullingArtifactRevisionAlertFragment$key } from '../../__generated__/BAIPullingArtifactRevisionAlertFragment.graphql';
import { App } from '../../app-shim';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIAlert from '../BAIAlert';
import BAIButton from '../BAIButton';
import BAIFlex from '../BAIFlex';
import BAIText from '../BAIText';
import { getArtifactRevisionProgressPercent } from './artifactHelpers';
import { graphql, useFragment, useMutation } from 'react-relay';

export interface BAIPullingArtifactRevisionAlertProps {
  pullingArtifactRevisionFrgmt: BAIPullingArtifactRevisionAlertFragment$key;
  onOk?: () => void;
}

const BAIPullingArtifactRevisionAlert = ({
  pullingArtifactRevisionFrgmt,
  onOk,
}: BAIPullingArtifactRevisionAlertProps) => {
  const { t } = useBAIi18n();
  const { modal, message } = App.useApp();

  const pullingArtifactRevision =
    useFragment<BAIPullingArtifactRevisionAlertFragment$key>(
      graphql`
        fragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {
          id
          fieldId
          version
          progress {
            totalBytes
            downloadedBytes
          }
        }
      `,
      pullingArtifactRevisionFrgmt,
    );

  const percent = getArtifactRevisionProgressPercent(
    pullingArtifactRevision.progress,
  );

  const [cancelPulling, isInflightCancelPulling] =
    useMutation<BAIPullingArtifactRevisionAlertCancelMutation>(graphql`
      mutation BAIPullingArtifactRevisionAlertCancelMutation($id: UUID!) {
        cancelArtifactRevisionImport(id: $id) {
          id
          ...BAIArtifactStatusBadgeFragment
        }
      }
    `);

  return (
    <BAIAlert
      type="info"
      showIcon
      title={`${t('comp:BAIPullingArtifactRevisionAlert.VersionIsPullingNow', {
        version: pullingArtifactRevision.version,
      })}${percent === null ? '' : ` (${percent}%)`}`}
      action={
        <BAIButton
          type="text"
          onClick={() => {
            modal.confirm({
              title: t('comp:BAIPullingArtifactRevisionAlert.CancelPull'),
              content: (
                <BAIFlex direction="column" align="stretch">
                  <BAIText>
                    {t(
                      'comp:BAIPullingArtifactRevisionAlert.YouAreAboutToCancelThisVersion',
                    )}
                    :
                    <BAIText strong>
                      &nbsp;{pullingArtifactRevision.version}
                    </BAIText>
                  </BAIText>
                  <br />
                  <BAIText type="danger">
                    <BAIText type="danger" strong>
                      {t('comp:BAIPullingArtifactRevisionAlert.WARNING')}:
                    </BAIText>
                    &nbsp;
                    {t(
                      'comp:BAIPullingArtifactRevisionAlert.CancelingWillRestartThePulling',
                    )}
                  </BAIText>
                </BAIFlex>
              ),
              cancelText: t('general.button.Close'),
              okButtonProps: {
                danger: true,
                loading: isInflightCancelPulling,
              },
              onOk: () => {
                cancelPulling({
                  variables: {
                    id: pullingArtifactRevision.fieldId,
                  },
                  onCompleted: (_res, errors) => {
                    if (errors && errors.length > 0) {
                      errors.forEach((err) =>
                        message.error(
                          err.message ??
                            t(
                              'comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling',
                            ),
                        ),
                      );
                      return;
                    }
                    onOk?.();
                    message.success(
                      t(
                        'comp:BAIPullingArtifactRevisionAlert.VersionPullCanceledSuccessfully',
                        {
                          version: pullingArtifactRevision.version,
                        },
                      ),
                    );
                  },
                  onError: (error) => {
                    message.error(
                      error.message ??
                        t(
                          'comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling',
                        ),
                    );
                  },
                });
              },
            });
          }}
        >
          {t('general.button.Cancel')}
        </BAIButton>
      }
    />
  );
};

export default BAIPullingArtifactRevisionAlert;
