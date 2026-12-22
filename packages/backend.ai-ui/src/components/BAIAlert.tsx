/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import './BAIAlert.css';
import { Banner, type BannerProps } from '@lablup/ui-common/Banner';
import classNames from 'classnames';
import React from 'react';
import type { ReactNode } from 'react';

export interface BAIAlertProps {
  /** antd `Alert.type`. Defaults to `info`, as antd did. */
  type?: 'info' | 'warning' | 'error' | 'success';
  title?: ReactNode;
  /** antd's deprecated alias for `title`. */
  message?: ReactNode;
  description?: ReactNode;
  /** antd rendered the status icon only on request; Banner always does. */
  showIcon?: boolean;
  icon?: ReactNode;
  closable?: boolean;
  onClose?: () => void;
  /** antd's full-width, square-cornered page banner. */
  banner?: boolean;
  action?: ReactNode;
  /** Accepted and ignored. */
  ghostInfoBg?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: ReactNode;
  'data-testid'?: string;
  id?: string;
  /** Defaults to `bannerLiveRole(type)`; `none` for a banner announced some other way. */
  role?: 'alert' | 'status' | 'none';
}

/**
 * The live role Astryx `Banner` derived from `status` before 0.7: an error or
 * warning is announced assertively, anything else politely.
 */
export const bannerLiveRole = (
  status: BannerProps['status'],
): 'alert' | 'status' =>
  status === 'error' || status === 'warning' ? 'alert' : 'status';

/** BAIAlert's props as `Banner` props; `BAIListAlert` shares the mapping. */
export const toBannerProps = ({
  type = 'info',
  title,
  message,
  description,
  showIcon: _showIcon,
  icon,
  closable,
  onClose,
  banner,
  action,
  ghostInfoBg: _ghostInfoBg,
  className,
  children: _children,
  role,
  ...restProps
}: BAIAlertProps): Omit<BannerProps, 'children'> => {
  const resolvedTitle = title ?? message;
  const hasTitle = resolvedTitle !== undefined && resolvedTitle !== null;
  return {
    ...restProps,
    role: role === 'none' ? undefined : (role ?? bannerLiveRole(type)),
    // The hook `BAIAlert.css` needs; every call site's own className still
    // rides along.
    className: classNames('bai-alert', className),
    status: type,
    title: hasTitle ? resolvedTitle : description,
    description: hasTitle ? description : undefined,
    icon,
    isDismissable: closable,
    onDismiss: onClose,
    container: banner ? 'section' : 'card',
    endContent: action,
  };
};

const BAIAlert: React.FC<BAIAlertProps> = ({ children, ...alertProps }) => (
  <Banner {...toBannerProps(alertProps)}>{children}</Banner>
);

export default BAIAlert;
