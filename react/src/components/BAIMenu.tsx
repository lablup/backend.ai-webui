/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import AstryxRouterLink from './AstryxRouterLink';
import { SideNavItem, SideNavSection } from '@lablup/ui-common/SideNav';
import React from 'react';

/**
 * The neutral menu shape produced by `useWebUIMenuItems` — an item, or a
 * titled group of items. Kept structural (not an import of the hook's types)
 * so both the general and the admin menu, which have different `group`
 * unions, satisfy it.
 */
export interface BAIMenuItem {
  key: string;
  labelText: string;
  icon?: React.ReactNode;
  to?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface BAIMenuGroup {
  type: 'group';
  name: string;
  labelText: string;
  children: Array<BAIMenuItem>;
}

export type BAIMenuEntry = BAIMenuItem | BAIMenuGroup;

interface BAIMenuProps {
  items: Array<BAIMenuEntry | undefined | null | false>;
  /** Keys of the currently active route (antd `selectedKeys`). */
  selectedKeys?: Array<string>;
  /** Hide the group headers while the sider rail is collapsed. */
  hideGroupName?: boolean;
}

const isGroup = (entry: BAIMenuEntry): entry is BAIMenuGroup =>
  (entry as BAIMenuGroup).type === 'group';

const renderItem = (item: BAIMenuItem, selectedKeys: Array<string>) => (
  <SideNavItem
    key={item.key}
    label={item.labelText}
    icon={item.icon}
    isSelected={selectedKeys.includes(item.key)}
    isDisabled={item.disabled}
    href={item.to}
    as={item.to ? AstryxRouterLink : undefined}
    onClick={item.onClick}
  />
);

const BAIMenu: React.FC<BAIMenuProps> = ({
  items,
  selectedKeys = [],
  hideGroupName = false,
}) => {
  'use memo';
  return (
    <>
      {items.map((entry) => {
        if (!entry) {
          return null;
        }
        if (isGroup(entry)) {
          return (
            <SideNavSection
              key={entry.name}
              title={entry.labelText}
              isHeaderHidden={hideGroupName}
            >
              {entry.children.map((child) => renderItem(child, selectedKeys))}
            </SideNavSection>
          );
        }
        return renderItem(entry, selectedKeys);
      })}
    </>
  );
};

export default BAIMenu;
