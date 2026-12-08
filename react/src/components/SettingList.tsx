/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSettingArrival } from '../hooks/useSettingArrival';
import SettingItem, { SettingItemProps } from './SettingItem';
import { Badge } from '@lablup/ui-common/Badge';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { Divider } from '@lablup/ui-common/Divider';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Icon } from '@lablup/ui-common/Icon';
import { Layout, LayoutContent, LayoutPanel } from '@lablup/ui-common/Layout';
import { List, ListItem } from '@lablup/ui-common/List';
import { Text } from '@lablup/ui-common/Text';
import { Toolbar } from '@lablup/ui-common/Toolbar';
import {
  BAIButton,
  BAIFlex,
  BAIModal,
  useBAIBreakpoint,
  useToggle,
  BAICheckboxInput,
  BAITextInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ArrowLeft, ChevronRight, Redo2, Search } from 'lucide-react';
import React, {
  CSSProperties,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

/** The visible text of a setting's title or description, so a JSX description is searchable too. */
const nodeText = (node: ReactNode): string => {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeText).join(' ');
  }
  if (React.isValidElement<{ children?: ReactNode }>(node)) {
    return nodeText(node.props.children);
  }
  return '';
};

// Frame budget for the settings shell (astryx docs layout — pick the shell and
// budget its regions in px before writing content). The legacy left tab rail
// was `tabBarStyle={{ minWidth: 200 }}` and grew to fit its labels;
// `LayoutPanel.width` is a fixed budget, so it is set one step wider so the
// longest group label in the app ("Experimental features", "Images /
// Environment") still fits beside its count badge instead of truncating.
const NAV_PANEL_WIDTH = 240;

// The body bleeds to the card border, so the host BAICard's padding (step 6)
// is the inset: nav labels get it from spacing-3 here + the spacious ListItem's
// spacing-3, the content pane from `LayoutContent padding={6}`.
const navPanelPadding: CSSProperties = {
  paddingBlock: 'var(--spacing-4)',
  paddingInline: 'var(--spacing-3)',
};

// Layout escapes the card padding on its own (`--container-padding-*`); the
// edge-to-edge divider above it belongs to the toolbar band.
const bodyBleed: CSSProperties = { marginBlockStart: 0 };
const inlineBleed: CSSProperties = {
  marginInlineStart: 'calc(-1 * var(--container-padding-inline-start, 0px))',
  marginInlineEnd: 'calc(-1 * var(--container-padding-inline-end, 0px))',
};
// The narrow nav list is a plain flex column, so it bleeds by hand.
const narrowNavBleed: CSSProperties = { ...bodyBleed, ...inlineBleed };

// The toolbar band runs edge to edge from just under the card header (BAICard
// stacks header and body with gap 4) down to the divider, so the sticky part
// covers the whole strip without covering the tab rail's rule.
const toolbarBand: CSSProperties = {
  ...inlineBleed,
  marginBlockStart: 'calc(-1 * var(--spacing-4))',
  paddingBlockStart: 'var(--spacing-4)',
  paddingInlineStart: 'var(--container-padding-inline-start, 0px)',
  paddingInlineEnd: 'var(--container-padding-inline-end, 0px)',
  paddingBlockEnd: 'var(--spacing-5)',
  borderBlockEnd: '1px solid var(--color-border)',
  background: 'var(--color-background-card)',
};

const ALL_NAV_KEY = 'all';

export type SettingGroup = {
  'data-testid': string;
  title: string;
  titleExtra?: ReactNode;
  description?: ReactNode;
  settingItems: SettingItemProps[];
  alert?: ReactNode;
};

interface SettingPageProps {
  settingGroups: Array<SettingGroup>;
  showChangedOptionFilter?: boolean;
  showResetButton?: boolean;
  showSearchBar?: boolean;
  primaryButton?: ReactNode;
  extraButton?: ReactNode;
  onReset?: () => void;
  /**
   * Drop the group nav column and render every group stacked. For hosts that
   * already own a category rail — the user-settings modal — where a second
   * `LayoutPanel` would be a nav inside a nav and a `Layout` inside a `Layout`.
   */
  hideGroupNav?: boolean;
  /**
   * Keep the toolbar band (search, filters, Reset / Apply, down to its divider)
   * and the group nav in view while the page scrolls. On by default with the
   * group nav; the stacked `hideGroupNav` layout has no band.
   */
  isStickyHeader?: boolean;
}

const stickyBand: CSSProperties = {
  ...toolbarBand,
  position: 'sticky',
  top: 0,
  zIndex: 1,
};

const GroupSettingItems: React.FC<
  {
    group: SettingGroup;
    hideEmpty?: boolean;
    // Narrow drill-down already names the section beside the back button
    // (the rail composition), so the in-pane heading would be a duplicate.
    hideTitle?: boolean;
    arrivalTitle?: string | null;
  } & React.HTMLAttributes<HTMLDivElement>
> = ({
  group,
  hideEmpty = true,
  hideTitle = false,
  arrivalTitle = null,
  ...props
}) => {
  if (hideEmpty && group.settingItems.length === 0) return false;
  return (
    <BAIFlex direction="column" align="stretch" gap="md" {...props}>
      <BAIFlex direction="column" align="stretch" gap="xs">
        {!hideTitle && (
          <>
            <BAIFlex align="start" justify="between">
              <BAIFlex gap="sm" align="start">
                <Heading level={5}>{group.title}</Heading>
                {group.titleExtra && <div>{group.titleExtra}</div>}
              </BAIFlex>
            </BAIFlex>
            <Divider />
          </>
        )}
        {group.description && (
          <Text color="secondary">{group.description}</Text>
        )}
      </BAIFlex>
      <BAIFlex direction="column" align="stretch" gap={'lg'}>
        {group.alert}
        {group.settingItems.map((item, idx) => (
          <SettingItem
            key={item.title + idx}
            {...item}
            isArrivalTarget={!!arrivalTitle && item.title === arrivalTitle}
          />
        ))}
      </BAIFlex>
    </BAIFlex>
  );
};

// The left rail is a `Layout` + `LayoutPanel` + `List` composition (ADR 0020
// §6); its selection is page-internal state, not `?tab=` (ADR 0021).
const SettingList: React.FC<SettingPageProps> = ({
  settingGroups,
  showChangedOptionFilter,
  showResetButton,
  showSearchBar,
  primaryButton,
  extraButton,
  onReset,
  hideGroupNav = false,
  isStickyHeader = !hideGroupNav,
}) => {
  'use memo';

  const { t } = useTranslation();
  // ADR 0020 R3: JS behaviour branches use `useBAIBreakpoint()`, not
  // Astryx `useMediaQuery` (which reports `false` on first render and flashes).
  // `md` is antd's 768px step — the same breakpoint the template drills down at.
  const { md } = useBAIBreakpoint();
  const isNarrow = !md;
  const [searchValue, setSearchValue] = useState('');
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [toolbarHeight, setToolbarHeight] = useState(0);
  useEffect(() => {
    const toolbar = toolbarRef.current;
    if (!isStickyHeader || !toolbar) return;
    const observer = new ResizeObserver(() =>
      setToolbarHeight(toolbar.offsetHeight),
    );
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, [isStickyHeader]);
  const [changedOptionFilter, setChangedOptionFilter] = useState(false);
  const [isOpenResetChangesModal, { toggle: setIsOpenResetChangesModal }] =
    useToggle(false);
  const [activeTabKey, setActiveTabKey] = useState(ALL_NAV_KEY);
  // Narrow viewports are a master→detail drill-down (template behaviour): the
  // nav list replaces the pane, and a back button returns to it.
  const [narrowView, setNarrowView] = useState<'nav' | 'detail'>('nav');

  const searchedItemFilter = (item: SettingItemProps) => {
    return [item.title, item.description]
      .map((val) => nodeText(val).toLowerCase())
      .some((val) => val.includes(searchValue.toLowerCase()));
  };

  const changedItemValidator = (item: SettingItemProps) => {
    if (
      item.value === null ||
      item.value === undefined ||
      item?.selectProps?.disabled ||
      item?.checkboxProps?.disabled
    ) {
      return false;
    }
    return item.value !== item.defaultValue;
  };

  const filteredSettingGroups = _.map(settingGroups, (group) => {
    return {
      ...group,
      settingItems: _.filter(
        group.settingItems,
        (item) =>
          (!changedOptionFilter || changedItemValidator(item)) &&
          searchedItemFilter(item),
      ),
    };
  });

  const totalItemCount = _.sumBy(
    filteredSettingGroups,
    (group) => group.settingItems.length,
  );

  const activeGroup =
    activeTabKey === ALL_NAV_KEY
      ? undefined
      : filteredSettingGroups[Number(activeTabKey.replace('index', ''))];

  // `?setting=` arrival only fires for an item that is actually on screen: the
  // nav view below `md` and a selected group both hide items the filter kept.
  // `hideGroupNav` has neither — every group is stacked at every width.
  const renderedSettingItems = hideGroupNav
    ? _.flatMap(filteredSettingGroups, 'settingItems')
    : isNarrow && narrowView === 'nav'
      ? []
      : activeTabKey === ALL_NAV_KEY
        ? _.flatMap(filteredSettingGroups, 'settingItems')
        : (activeGroup?.settingItems ?? []);
  const arrivalTitle = useSettingArrival(_.map(renderedSettingItems, 'title'));

  const navItems = [
    {
      key: ALL_NAV_KEY,
      label: t('general.All'),
      count: totalItemCount,
    },
    ..._.map(filteredSettingGroups, (group, idx) => ({
      key: `index${idx}`,
      label: group.title,
      count: group.settingItems.length,
    })),
  ];
  const activeNavItem =
    _.find(navItems, (item) => item.key === activeTabKey) ?? navItems[0];

  const selectNavItem = (key: string) => {
    setActiveTabKey(key);
    setNarrowView('detail');
  };

  const navList = (
    <BAIFlex
      direction="column"
      align="stretch"
      style={
        isStickyHeader && !isNarrow
          ? { ...navPanelPadding, position: 'sticky', top: toolbarHeight }
          : navPanelPadding
      }
    >
      <List density="spacious">
        {_.map(navItems, (item) => (
          <ListItem
            key={item.key}
            label={item.label}
            endContent={
              isNarrow ? (
                <Icon icon={ChevronRight} size="sm" color="secondary" />
              ) : (
                <Badge label={item.count} variant="neutral" />
              )
            }
            isSelected={!isNarrow && activeTabKey === item.key}
            onClick={() => selectNavItem(item.key)}
          />
        ))}
      </List>
    </BAIFlex>
  );

  const allGroupsPane =
    totalItemCount > 0 ? (
      <BAIFlex direction="column" align="stretch" gap={'xl'}>
        {_.map(filteredSettingGroups, (group) => (
          <GroupSettingItems
            data-testid={group?.['data-testid']}
            key={group.title}
            group={group}
            hideEmpty
            arrivalTitle={arrivalTitle}
          />
        ))}
      </BAIFlex>
    ) : (
      <EmptyState title={t('settings.NoChangesToDisplay')} isCompact />
    );

  const settingsPane =
    activeTabKey === ALL_NAV_KEY ? (
      allGroupsPane
    ) : activeGroup && activeGroup.settingItems.length > 0 ? (
      <BAIFlex direction="column" align="stretch" gap={'xl'}>
        <GroupSettingItems
          group={activeGroup}
          hideEmpty
          hideTitle={isNarrow}
          arrivalTitle={arrivalTitle}
        />
      </BAIFlex>
    ) : (
      <EmptyState title={t('settings.NoChangesToDisplay')} isCompact />
    );

  return (
    <>
      <BAIFlex direction="column" gap={hideGroupNav ? 'md' : 0} align="stretch">
        <BAIFlex
          ref={toolbarRef}
          justify="start"
          gap={'xs'}
          wrap="nowrap"
          style={
            hideGroupNav ? undefined : isStickyHeader ? stickyBand : toolbarBand
          }
        >
          {!!showSearchBar && (
            // The flex item is the field's OUTER box, which `TextInput` does
            // not expose (its `style` lands on the inner control), so the
            // "take the remainder" basis has to be set from a wrapper.
            <BAIFlex style={{ flex: 1, minWidth: 0 }}>
              <BAITextInput
                aria-label={t('settings.SearchPlaceholder')}
                startIcon={Search}
                placeholder={t('settings.SearchPlaceholder')}
                onChange={(nextValue) => setSearchValue(nextValue)}
                value={searchValue}
                // POLISH-3 item 5 — the search box fills the rest of the row,
                // as legacy did. antd `Input` carries `width: 100%`, so as a
                // flex item it claimed the row and shrank to leave room for the
                // filter checkbox and the buttons beside it; Astryx `TextInput`
                // sizes to its own content box instead (measured 252px against
                // a 1262px row). `width` is TextInput's own prop for this and
                // sizes the whole field (label + control + status) together.
                width="100%"
              />
            </BAIFlex>
          )}
          {!!showChangedOptionFilter && (
            <BAICheckboxInput
              value={changedOptionFilter}
              onChange={(checked) => setChangedOptionFilter(checked)}
            >
              {t('settings.ShowOnlyChanged')}
            </BAICheckboxInput>
          )}
          {extraButton}
          {!!showResetButton && (
            <BAIButton
              danger
              icon={<Redo2 size="1em" />}
              onClick={() => setIsOpenResetChangesModal()}
            >
              {t('button.Reset')}
            </BAIButton>
          )}
          {primaryButton}
        </BAIFlex>
        {hideGroupNav ? (
          allGroupsPane
        ) : isNarrow && narrowView === 'nav' ? (
          <BAIFlex direction="column" align="stretch" style={narrowNavBleed}>
            {navList}
          </BAIFlex>
        ) : (
          <Layout
            height="auto"
            padding={0}
            style={bodyBleed}
            start={
              isNarrow ? undefined : (
                <LayoutPanel
                  hasDivider
                  padding={0}
                  width={NAV_PANEL_WIDTH}
                  isScrollable={false}
                  role="navigation"
                  label={t('webui.menu.Settings')}
                >
                  {navList}
                </LayoutPanel>
              )
            }
            content={
              <LayoutContent padding={6} isScrollable={false}>
                <BAIFlex direction="column" align="stretch" gap={'md'}>
                  {isNarrow && (
                    <Toolbar
                      label={activeNavItem.label}
                      gap={2}
                      startContent={
                        <>
                          <Button
                            label={t('webui.menu.GoBack')}
                            variant="ghost"
                            size="sm"
                            isIconOnly
                            icon={<Icon icon={ArrowLeft} size="sm" />}
                            onClick={() => setNarrowView('nav')}
                          />
                          <Heading level={5}>{activeNavItem.label}</Heading>
                        </>
                      }
                    />
                  )}
                  {settingsPane}
                </BAIFlex>
              </LayoutContent>
            }
          />
        )}
      </BAIFlex>
      <BAIModal
        open={isOpenResetChangesModal}
        title={t('dialog.ask.DoYouWantToResetChanges')}
        okText={t('button.Reset')}
        okButtonProps={{ danger: true }}
        onOk={() => {
          onReset ? onReset() : resetSettingItems(settingGroups);
          setIsOpenResetChangesModal();
        }}
        cancelText={t('button.Cancel')}
        onCancel={() => setIsOpenResetChangesModal()}
      >
        <Banner
          role="alert"
          status="warning"
          title={t('dialog.warning.CannotBeUndone')}
        />
      </BAIModal>
    </>
  );
};

export default SettingList;

const resetSettingItems = (settingGroups: SettingGroup[]) => {
  _.flatMap(settingGroups, (item) => item.settingItems).forEach((option) => {
    if (option.onReset) {
      option.onReset();
    } else {
      !option?.selectProps?.disabled &&
        !option?.checkboxProps?.disabled &&
        option?.onChange?.(option.defaultValue);
    }
  });
};
