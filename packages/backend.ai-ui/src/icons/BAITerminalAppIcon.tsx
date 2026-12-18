import { default as logo } from './TerminalApp.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAITerminalAppIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAITerminalAppIcon: React.FC<BAITerminalAppIconProps> = ({
  'aria-label': ariaLabel = 'terminal',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAITerminalAppIcon;
