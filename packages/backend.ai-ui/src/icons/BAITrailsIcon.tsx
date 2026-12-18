import { default as logo } from './Trails.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAITrailsIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAITrailsIcon: React.FC<BAITrailsIconProps> = ({
  'aria-label': ariaLabel = 'trails',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAITrailsIcon;
