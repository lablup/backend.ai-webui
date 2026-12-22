/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { nodeToAccessibleLabel } from '../helper/astryxLabel';
import BAIButton from './BAIButton';
import './BAICard.css';
import BAITabList from './BAITabList';
import { Card } from '@lablup/ui-common/Card';
import { Divider } from '@lablup/ui-common/Divider';
import { Skeleton } from '@lablup/ui-common/Skeleton';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Tab } from '@lablup/ui-common/TabList';
import { Heading, Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { CircleHelp, CircleX, TriangleAlert } from 'lucide-react';
import React, { createRef } from 'react';
import type { CSSProperties, ReactNode, Ref } from 'react';

/** antd `Card`'s `tabList` item, restated locally. */
export interface BAICardTabItem {
  key: string;
  label?: ReactNode;
  /** antd's pre-v5 name for `label`; still passed by a few call sites. */
  tab?: ReactNode;
  /**
   * Trailing slot inside the tab (a count badge); help text goes in `tooltip`.
   *
   * Astryx `Tab` is `label` (a required STRING that doubles as the accessible
   * name) plus `endContent`. A JSX `label` therefore has to be SPLIT, and only
   * the call site knows where the seam is — so it passes the extras here and
   * keeps `label` a plain string. See the render note below for what used to
   * happen when it did not.
   */
  endContent?: ReactNode;
  /**
   * Help text anchored on the tab itself (hover or focus the tab), shown with a
   * decorative help glyph. Never put a tooltip trigger in `endContent`: it
   * renders inside the tab's `<button>`.
   */
  tooltip?: ReactNode;
  /**
   * Rendered as `aria-disabled`: the tab stays visible, Astryx `Tab` ignores
   * its clicks, and `onTabChange` is never called with its key.
   */
  disabled?: boolean;
}

export interface BAICardSlotStyles {
  header?: CSSProperties;
  body?: CSSProperties;
  cover?: CSSProperties;
  actions?: CSSProperties;
  extra?: CSSProperties;
  title?: CSSProperties;
}

export interface BAICardProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'color' | 'children'
> {
  /** Visual status of the card affecting border color and extra button icons */
  status?: 'success' | 'error' | 'warning' | 'default';
  title?: ReactNode;
  /** Custom content to display in the header area */
  extra?: ReactNode;
  /** Title for the extra button that appears in the header */
  extraButtonTitle?: string | ReactNode;
  /** Show header divider. Automatically enabled when tabList is specified */
  showDivider?: boolean;
  /** Callback function triggered when the extra button is clicked */
  onClickExtraButton?: () => void;
  size?: 'default' | 'small';
  /**
   * Astryx `Card` padding step; overrides the `size`-derived default (6, or 3
   * for `size="small"`). The full-bleed tab strip follows it (BAICard.css).
   */
  padding?: React.ComponentProps<typeof Card>['padding'];
  /** Astryx `Card` width passthrough. */
  width?: React.ComponentProps<typeof Card>['width'];
  /** antd's nested/inner card treatment. */
  type?: 'inner';
  /** antd v5 `bordered` / antd v6 `variant` — both mean the same thing here. */
  bordered?: boolean;
  variant?: 'outlined' | 'borderless';
  hoverable?: boolean;
  loading?: boolean;
  cover?: ReactNode;
  actions?: Array<ReactNode>;
  tabList?: Array<BAICardTabItem>;
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  onTabChange?: (key: string) => void;
  tabBarExtraContent?: ReactNode;
  /** Accepted and ignored. */
  styles?: BAICardSlotStyles;
  children?: ReactNode;
  /** React ref for the card container */
  ref?: Ref<HTMLDivElement> | undefined;
  [key: `data-${string}`]: string | undefined;
}

const BAICard: React.FC<BAICardProps> = ({
  status = 'default',
  extraButtonTitle,
  onClickExtraButton,
  extra,
  title,
  size,
  padding,
  width,
  type,
  bordered: _bordered,
  variant: _variant,
  hoverable,
  loading,
  cover,
  actions,
  tabList,
  activeTabKey,
  defaultActiveTabKey,
  onTabChange,
  tabBarExtraContent,
  showDivider,
  styles: _styles,
  className,
  children,
  ...cardProps
}) => {
  'use memo';
  const extraNode =
    extra ||
    (extraButtonTitle ? (
      <BAIButton
        type="link"
        size={size === 'small' ? 'small' : undefined}
        className={
          status === 'error'
            ? 'bai-card-extra--error'
            : status === 'warning'
              ? 'bai-card-extra--warning'
              : undefined
        }
        icon={
          status === 'error' ? (
            <CircleX size="1em" />
          ) : status === 'warning' ? (
            <TriangleAlert size="1em" />
          ) : undefined
        }
        onClick={onClickExtraButton}
      >
        {extraButtonTitle}
      </BAIButton>
    ) : undefined);

  const hasTitleRow = !!title || !!extraNode;
  const tabs = tabList ?? [];
  const activeTab = activeTabKey ?? defaultActiveTabKey ?? tabs[0]?.key ?? '';
  // antd's `Card` put `tabList` INSIDE `.ant-card-head`, so a title-less tabbed
  // card opened with the tab strip welded to the card's top edge. When a title
  // or a cover comes first the strip is a mid-card rule instead, and the
  // top-edge weld must not apply.
  const tabsAreFirstRow = !hasTitleRow && !cover;
  const tooltipTabKeys = tabs
    .filter((tab) => tab.tooltip)
    .map((tab) => tab.key)
    .join('\n');
  // Keyed on the joined keys so the compiler keeps the anchors stable across renders.
  const tooltipAnchorRefs = new Map(
    (tooltipTabKeys ? tooltipTabKeys.split('\n') : []).map((key) => [
      key,
      createRef<HTMLButtonElement>(),
    ]),
  );

  return (
    <Card
      {...cardProps}
      className={[
        'bai-card',
        size === 'small' ? 'bai-card--compact' : '',
        status !== 'default' ? `bai-card--${status}` : '',
        // Kept verbatim: `.bai-card-error` is an existing hook the app styles
        // and asserts on, and dropping it would be a silent contract change.
        status === 'error' ? 'bai-card-error' : '',
        hoverable ? 'bai-card--hoverable' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      variant={type === 'inner' ? 'muted' : 'default'}
      padding={padding ?? (size === 'small' ? 3 : 6)}
      width={width}
    >
      {/* A tabbed card keeps 16px under its tab rail at every size (BAICard.css). */}
      <VStack gap={size === 'small' && !tabs.length ? 3 : 4} align="stretch">
        {cover}
        {hasTitleRow ? (
          // `bai-card__head` / `bai-card__extra` are ANCHORS, not styling
          // hooks: two product tours (`SessionLauncherErrorTourProps`,
          // `AdminDeploymentPresetValidationTour`) point a step at the error
          // card's header and at its action slot, and can only reach them by
          // query since the elements are rendered here, not at the call site.
          // They used to query `.ant-card-head` / `.ant-card-extra`, which
          // this component stopped emitting when it was rebuilt on Astryx —
          // silently, because a missing tour anchor degrades to an unanchored
          // step rather than throwing. Named in BAI's own namespace so the
          // same thing cannot happen again on the next engine change.
          <HStack
            className="bai-card__head"
            justify={title ? 'between' : 'end'}
            align="start"
            wrap="wrap"
            gap={2}
          >
            {typeof title === 'string' ? (
              <Heading
                level={5}
                className={
                  size === 'small' ? 'bai-card__title--compact' : undefined
                }
              >
                {title}
              </Heading>
            ) : (
              title
            )}
            {extraNode ? (
              <HStack className="bai-card__extra" gap={2}>
                {extraNode}
              </HStack>
            ) : null}
          </HStack>
        ) : null}
        {tabs.length ? (
          <BAITabList
            className={
              tabsAreFirstRow
                ? 'bai-card__tabs bai-card__tabs--top'
                : 'bai-card__tabs'
            }
            value={activeTab}
            onChange={(key) => {
              if (!tabs.find((tab) => tab.key === key)?.disabled)
                onTabChange?.(key);
            }}
            tabBarExtraContent={tabBarExtraContent}
          >
            {tabs.map((tab) => {
              const rawLabel = tab.label ?? tab.tab;
              return (
                <Tab
                  key={tab.key}
                  ref={tooltipAnchorRefs.get(tab.key)}
                  value={tab.key}
                  // `Tab.label` is a required STRING that doubles as the
                  // accessible name (P2), so a JSX tab label is flattened
                  // for the name; extras come only from `endContent`.
                  label={nodeToAccessibleLabel(rawLabel)}
                  endContent={
                    tab.tooltip ? (
                      <>
                        {tab.endContent}
                        <Text color="placeholder">
                          <CircleHelp size="1em" aria-hidden />
                        </Text>
                      </>
                    ) : (
                      tab.endContent
                    )
                  }
                  aria-disabled={tab.disabled ? true : undefined}
                />
              );
            })}
          </BAITabList>
        ) : showDivider ? (
          <Divider className="bai-card__divider" />
        ) : null}
        {/* Outside the TabList, so the tab button itself gets aria-describedby. */}
        {tabs.map((tab) => {
          const anchorRef = tooltipAnchorRefs.get(tab.key);
          return tab.tooltip && anchorRef ? (
            <Tooltip
              key={tab.key}
              anchorRef={anchorRef}
              content={tab.tooltip}
            />
          ) : null;
        })}
        {loading ? (
          <VStack gap={2} align="stretch">
            <Skeleton height={16} width="60%" />
            <Skeleton height={16} width="100%" index={1} />
            <Skeleton height={16} width="80%" index={2} />
          </VStack>
        ) : (
          children
        )}
        {actions?.length ? (
          <>
            <Divider />
            <HStack justify="around" align="center" gap={2}>
              {actions}
            </HStack>
          </>
        ) : null}
      </VStack>
    </Card>
  );
};

BAICard.displayName = 'BAICard';

export default BAICard;
