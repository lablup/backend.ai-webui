/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import './BAISider.css';
import { SideNav } from '@lablup/ui-common/SideNav';
import classNames from 'classnames';
import React from 'react';

export interface BAISiderProps {
  className?: string;
  /**
   * Ref to the shell (the rail's positioning/hover box), not to `SideNav`
   * itself — callers use it for hover detection, which must include the
   * protruding `overlay` controls.
   */
  ref?: React.Ref<HTMLElement>;
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  logo?: React.ReactNode;
  logoCollapsed?: React.ReactNode;
  /** Sticky footer area (terms links, version). */
  footer?: React.ReactNode;
  /**
   * Controls anchored to the rail's box but rendered OUTSIDE `SideNav`'s
   * clipping contexts — the hover-revealed collapse toggle. Positioned
   * against this component's `position: relative` shell.
   */
  overlay?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * The legacy antd `Layout.Sider` metrics, restored (see the `width` note in
 * the file header). These constants are the single source of truth for
 * callers that need the rail's footprint; the values themselves are applied
 * in the theme (expanded, `SIDE_NAV_DENSITY`) and in `BAISider.css`
 * (collapsed, `.bai-sider--collapsed`) — Astryx `SideNav` takes no width prop.
 */
export const COLLAPSED_SIDER_WIDTH = 74;
export const SIDER_WIDTH = 240;

const BAISider: React.FC<BAISiderProps> = ({
  ref,
  children,
  logo,
  logoCollapsed,
  footer,
  collapsed = false,
  onCollapse,
  overlay,
  className,
}) => {
  'use memo';
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className="bai-sider-shell"
      style={{
        position: 'relative',
        display: 'flex',
        // See "THE SHELL WRAPPER" in the file header: restores the
        // `flex: 0 0 <width>` contract antd's Layout.Sider provided and
        // Astryx delegates to AppShell.
        flexShrink: 0,
        height: '100%',
      }}
    >
      <SideNav
        className={classNames(
          'bai-sider',
          // The collapsed rail needs a selector of its own: `SideNav` reflects
          // no collapsed state onto the DOM (`themeProps('side-nav')` carries
          // no `data-*` for it), and the theme's nav-item density has to be
          // stood down at rail width. See `BAISider.css`.
          collapsed && 'bai-sider--collapsed',
          className,
        )}
        style={{
          boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.10)',
          height: '100%',
        }}
        collapsible={{
          isCollapsed: collapsed,
          onCollapsedChange: (isCollapsed) => onCollapse?.(isCollapsed),
          hasButton: false,
        }}
        header={
          <div className="logo-and-text-container draggable">
            <div className="logo-img-wrap non-draggable">
              <div style={{ display: collapsed ? 'none' : 'block' }}>
                {logo}
              </div>
              <div style={{ display: collapsed ? 'block' : 'none' }}>
                {logoCollapsed}
              </div>
            </div>
          </div>
        }
        footer={footer}
      >
        {children}
      </SideNav>
      {overlay}
    </div>
  );
};

BAISider.displayName = 'BAISider';
export default BAISider;
