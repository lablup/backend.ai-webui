/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SFTPServerButtonV2Fragment$key } from '../__generated__/SFTPServerButtonV2Fragment.graphql';
import { ProjectContextOrNull } from '../types/projectContext';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIButton, BAIButtonProps } from 'backend.ai-ui';
import { Ellipsis } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface SFTPServerButtonV2Props extends BAIButtonProps {
  showTitle?: boolean;
  vfolderNodeFrgmt: SFTPServerButtonV2Fragment$key;
  /** Kept for the callers; the button is disabled with or without a project. */
  project: ProjectContextOrNull;
  noProjectTooltip?: string;
}

/**
 * The v2 API has no SFTP session or SFTP resource group yet, so the button is
 * blocked and the tooltip says why.
 */
const SFTPServerButtonV2: React.FC<SFTPServerButtonV2Props> = ({
  showTitle = true,
  vfolderNodeFrgmt,
  project,
  noProjectTooltip,
  ...buttonProps
}) => {
  'use memo';
  const { t } = useTranslation();

  useFragment(
    graphql`
      fragment SFTPServerButtonV2Fragment on VFolder {
        id
      }
    `,
    vfolderNodeFrgmt,
  );

  const tooltip =
    project === null && noProjectTooltip
      ? noProjectTooltip
      : t('data.explorer.SFTPServerNotSupported');

  return (
    <Tooltip content={tooltip}>
      <ButtonGroup label={t('data.explorer.RunSSH/SFTPserver')}>
        <BAIButton
          icon={
            <img
              width="18"
              height="18"
              src="/resources/icons/sftp.png"
              alt="SSH / SFTP"
            />
          }
          {...buttonProps}
          // After the spread: a caller must not re-enable it.
          disabled
        >
          {showTitle && t('data.explorer.RunSSH/SFTPserver')}
        </BAIButton>
        <IconButton
          label={t('import.StartWithOptions')}
          icon={<Ellipsis size="1em" />}
          isDisabled
        />
      </ButtonGroup>
    </Tooltip>
  );
};

export default SFTPServerButtonV2;
