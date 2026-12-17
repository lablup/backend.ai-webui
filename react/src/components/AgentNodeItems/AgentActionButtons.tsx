/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentActionButtonsFragment$key } from '../../__generated__/AgentActionButtonsFragment.graphql';
import AgentMoveResourceGroupModal from '../AgentMoveResourceGroupModal';
import AgentSettingModal from '../AgentSettingModal';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { IconButton } from '@lablup/ui-common/IconButton';
import { ArrowRightLeft, Settings } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface AgentActionButtonsProps {
  /** Astryx size scale (`sm|md|lg`); antd `size="large"` → `"lg"` at callers. */
  size?: 'sm' | 'md' | 'lg';
  agentFrgmt?: AgentActionButtonsFragment$key | null;
}

const AgentActionButtons: React.FC<AgentActionButtonsProps> = ({
  size,
  agentFrgmt,
}) => {
  'use memo';
  const { t } = useTranslation();

  const [openSettingModal, setOpenSettingModal] = useState(false);
  const [openMoveModal, setOpenMoveModal] = useState(false);

  const agent = useFragment(
    graphql`
      fragment AgentActionButtonsFragment on Agent {
        ...AgentSettingModalFragment
        ...AgentMoveResourceGroupModalFragment
      }
    `,
    agentFrgmt,
  );

  return (
    <>
      <ButtonGroup label={t('general.Control')} size={size}>
        <IconButton
          icon={<Settings size="1em" />}
          label={t('agent.Settings')}
          tooltip={t('agent.Settings')}
          onClick={() => setOpenSettingModal(true)}
        />
        <IconButton
          icon={<ArrowRightLeft size="1em" />}
          label={t('agent.MoveResourceGroup')}
          tooltip={t('agent.MoveResourceGroup')}
          onClick={() => setOpenMoveModal(true)}
        />
      </ButtonGroup>

      <AgentSettingModal
        agentFrgmt={agent}
        open={openSettingModal}
        onRequestClose={() => {
          setOpenSettingModal(false);
        }}
      />
      <AgentMoveResourceGroupModal
        agentFrgmt={agent}
        open={openMoveModal}
        onRequestClose={() => {
          setOpenMoveModal(false);
        }}
      />
    </>
  );
};

export default AgentActionButtons;
