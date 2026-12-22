/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { useBAIi18n } from '../hooks/useBAIi18n';
import { IconButton } from '@lablup/ui-common/IconButton';
import { ArrowLeft } from 'lucide-react';
import { NavigateOptions, To, useNavigate } from 'react-router-dom';

export interface BAIBackButtonProps {
  to: To;
  options?: NavigateOptions;
}

const BAIBackButton = ({ to, options }: BAIBackButtonProps) => {
  const navigate = useNavigate();
  const { t } = useBAIi18n();
  const label = t('general.button.Back');
  return (
    <IconButton
      variant="ghost"
      label={label}
      tooltip={label}
      icon={<ArrowLeft size={18} />}
      onClick={() => navigate(to, options)}
    />
  );
};

export default BAIBackButton;
