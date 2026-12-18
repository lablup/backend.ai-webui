import { default as logo } from './Models.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAIModelsIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIModelsIcon: React.FC<BAIModelsIconProps> = ({
  'aria-label': ariaLabel = 'models',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIModelsIcon;
