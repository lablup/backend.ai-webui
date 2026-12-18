import { default as logo } from './furiosa.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAIFuriosaIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIFuriosaIcon: React.FC<BAIFuriosaIconProps> = ({
  'aria-label': ariaLabel = 'furiosa',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIFuriosaIcon;
