/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIProjectResourcePolicySelect } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

/**
 * PILOT-DECISION: the props no longer `extend SelectProps` (antd); they are
 * the union of what the three call sites pass (UpdateUsersModal,
 * UserSettingModal, BulkCreateUserFromCSVModal) plus what `Form.Item` injects.
 */
interface Props {
  /** Injected by `Form.Item`. The resource policy `entityId` (UUID). */
  value?: string;
  /** Injected by `Form.Item`. */
  onChange?: (value: string | undefined) => void;
  allowClear?: boolean;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

/**
 * A user takes the same resource policy as a project and a domain, so this
 * lists the resource policies of `BAIProjectResourcePolicySelect`. The value
 * is the resource policy `entityId` (UUID), the label its name.
 */
const UserResourcePolicySelect: React.FC<Props> = (selectProps) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIProjectResourcePolicySelect
      aria-label={t('resourcePolicy.ResourcePolicy')}
      placeholder={t('credential.SelectPolicy')}
      {...selectProps}
    />
  );
};

export default UserResourcePolicySelect;
