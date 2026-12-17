/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PanelDetailLinkButton from './PanelDetailLinkButton';
import PanelEditControls from './PanelEditControls';
import PanelSettingsHeaderControls, {
  PanelHeaderSettingsContext,
} from './PanelSettingsHeaderControls';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemTitle,
  BAIFlex,
  BAIIconWithTooltip,
  useIsInBAIBoardItem,
} from 'backend.ai-ui';
import { CircleHelp } from 'lucide-react';
import React, { use } from 'react';

export interface PanelFrameProps {
  title: string;
  /** A small glyph before the title. */
  icon?: React.ReactNode;
  tooltip?: React.ReactNode;
  /** Card controls shown in the title row. */
  extra?: React.ReactNode;
  onEdit?: () => void;
  onRemove?: () => void;
  children: React.ReactNode;
}

/**
 * The shared card shell: a title row (with the edit/remove controls while the
 * board is in edit mode) that becomes the board item's title, and the body as
 * its description. On a board the board pads both; elsewhere (the panel
 * modal's preview) the frame insets itself.
 */
const PanelFrame: React.FC<PanelFrameProps> = ({
  title,
  icon,
  tooltip,
  extra,
  onEdit,
  onRemove,
  children,
}) => {
  'use memo';
  const { token } = useTheme();
  const isInBoard = useIsInBAIBoardItem();
  const hasHeaderSettings = !!use(PanelHeaderSettingsContext);
  const heading = icon ? (
    // One line with an ellipsis (full title on hover), so sibling cards keep their body at the same height.
    <BAIFlex align="center" gap="xs" style={{ flexShrink: 1, minWidth: 0 }}>
      {icon}
      <Heading level={5} maxLines={1} style={{ minWidth: 0 }}>
        {title}
      </Heading>
    </BAIFlex>
  ) : hasHeaderSettings ? (
    <Heading level={5}>{title}</Heading>
  ) : (
    title
  );

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      style={{
        height: '100%',
        ...(isInBoard ? {} : { paddingInline: token('--spacing-8') }),
      }}
    >
      <BAIBoardItemTitle
        // A one-line title must shrink in place: on a wrapping row, a title wider than the card
        // pushes the (often empty) controls onto a second line, and the row gap moves the body down.
        style={icon && !hasHeaderSettings ? { flexWrap: 'nowrap' } : undefined}
        title={
          hasHeaderSettings ? (
            // The card's own controls follow the title and its help glyph; the row's end keeps the actions.
            <BAIFlex align="center" gap="xs" wrap="wrap">
              {heading}
              {tooltip ? (
                <BAIIconWithTooltip
                  icon={<CircleHelp size="1em" />}
                  content={tooltip}
                />
              ) : null}
              <PanelSettingsHeaderControls />
            </BAIFlex>
          ) : (
            heading
          )
        }
        tooltip={hasHeaderSettings ? undefined : tooltip}
        extra={
          <BAIFlex align="center" gap="xxs">
            {extra}
            <PanelDetailLinkButton />
            <PanelEditControls
              title={title}
              onEdit={onEdit}
              onRemove={onRemove}
            />
          </BAIFlex>
        }
      />
      <BAIFlex
        direction="column"
        align="stretch"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          // Room for content that reaches into the card's inset (the accelerator box), without moving the rest.
          paddingInline: token('--spacing-4'),
          marginInline: `calc(-1 * ${token('--spacing-4')})`,
          ...(isInBoard ? {} : { marginBottom: token('--spacing-4') }),
        }}
      >
        {children}
      </BAIFlex>
    </BAIFlex>
  );
};

export default PanelFrame;
