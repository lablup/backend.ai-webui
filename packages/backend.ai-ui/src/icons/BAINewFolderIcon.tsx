import { default as logo } from './NewFolder.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAINewFolderIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAINewFolderIcon: React.FC<BAINewFolderIconProps> = ({
  'aria-label': ariaLabel = 'new folder',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAINewFolderIcon;
