import { default as logo } from './ModelStore.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAIModelStoreIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAIModelStoreIcon: React.FC<BAIModelStoreIconProps> = ({
  'aria-label': ariaLabel = 'model store',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAIModelStoreIcon;
