/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 `BAIAlert` on Astryx (to-astryx phase 3, ticket A).

 FRONTIER COMPONENT — antd `Alert`'s prop names stay on the surface so the 18
 call sites in 15 files (plus `BAIListAlert`) do not change; internally it is
 an Astryx `Banner` (MAPPING §4, `Alert -> Banner`):

   `type`        -> `status`   (info | warning | error | success — all four ✅)
   `title`       -> `title`    (antd v6 name; `message` is antd's deprecated
                                alias and is accepted here for the 2 sites
                                that still pass it)
   `description` -> `description`
   `closable`    -> `isDismissable` (+ `onClose` -> `onDismiss`)
   `banner`      -> `container="section"`
   `action`      -> `endContent`  (the established Banner idiom on this branch)
   `showIcon`    -> DROPPED — Banner always shows the status icon
   `icon`        -> `icon` (Banner does allow the override)

 Banner keeps its DEFAULT Astryx style (standing decision on this branch): the
 `bai-alert*` re-theme is gone, and with it the whole of `BAIAlert.css`.

 PILOT-DECISION — `ghostInfoBg`. The prop repainted an `info` alert with the
 plain surface background + a neutral border instead of antd's blue tint (one
 live call site, `BAIProjectBulkEditModal`, passes `false` to opt OUT).
 Astryx `Banner` owns its header colour per `status` and exposes no knob, so
 the prop is now a NO-OP kept only for source compatibility. Reproducing it
 would be a per-component CSS block fighting `astryx-base` on the one status
 that already reads as the quietest of the four.

 PILOT-DECISION — `description={description || ' '}`. The old wrapper injected
 a blank description to force antd's two-line "NEO" layout. Banner lays out
 title/description natively, so the hack is dropped; a description-only call
 site (`<BAIAlert description={…} />`, no title) promotes its description into
 the required `title` slot rather than rendering an empty header.

 The one exception to "Banner keeps its DEFAULT Astryx style" is the single
 rule in `BAIAlert.css`, which RESTORES that default: Banner centres its
 header slots whenever a banner has actions and no description, on the
 assumption that such a banner is one line tall — and the promotion above
 makes that predicate fire on exactly the call sites whose copy is longest.
 See the file for the measurement and the reasoning.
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
  /** No-op since the Astryx conversion — see the PILOT-DECISION above. */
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

const BAIAlert: React.FC<BAIAlertProps> = ({ children, ...alertProps }) => {
  'use memo';
  return <Banner {...toBannerProps(alertProps)}>{children}</Banner>;
};

export default BAIAlert;
