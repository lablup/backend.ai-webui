import { default as logo } from './Purge.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAIPurgeIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIPurgeIcon: React.FC<BAIPurgeIconProps> = ({
  'aria-label': ariaLabel = 'purge',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIPurgeIcon;
