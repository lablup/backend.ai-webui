import Icon, { CustomIconComponentProps } from './iconShim';
import { default as logo } from './rebel.svg?react';

interface BAIRebelIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIRebelIcon: React.FC<BAIRebelIconProps> = ({
  'aria-label': ariaLabel = 'rebel',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIRebelIcon;
