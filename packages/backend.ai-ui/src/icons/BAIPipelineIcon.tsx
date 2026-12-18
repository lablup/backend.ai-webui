import { default as logo } from './Pipeline.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAIPipelineIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIPipelineIcon: React.FC<BAIPipelineIconProps> = ({
  'aria-label': ariaLabel = 'pipeline',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIPipelineIcon;
