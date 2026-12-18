import { default as logo } from './SystemMonitor.svg?react';
import Icon, { CustomIconComponentProps } from './iconShim';

interface BAISystemMonitorIconProps extends Omit<
  CustomIconComponentProps,
  'width' | 'height' | 'fill'
> {
  'aria-label'?: string;
}

const BAISystemMonitorIcon: React.FC<BAISystemMonitorIconProps> = ({
  'aria-label': ariaLabel = 'system monitor',
  ...props
}) => {
  'use memo';
  return <Icon component={logo} aria-label={ariaLabel} {...props} />;
};

export default BAISystemMonitorIcon;
