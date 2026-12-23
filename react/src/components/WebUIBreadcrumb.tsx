/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AstryxRouterLink from './AstryxRouterLink';
import { BreadcrumbItem, Breadcrumbs } from '@lablup/ui-common/Breadcrumbs';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAIFlexProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useMatches } from 'react-router-dom';

// `match.pathname` is decoded by the router; decode an address the same way,
// keeping it as it is when it cannot be decoded (the router's `decodePath`).
const toMatchPathname = (href: string) => {
  const { pathname } = new URL(href, window.location.origin);
  try {
    return pathname
      .split('/')
      .map((segment) => decodeURIComponent(segment).replace(/\//g, '%2F'))
      .join('/');
  } catch {
    return pathname;
  }
};

interface WebUIBreadcrumbProps extends BAIFlexProps {}
const WebUIBreadcrumb: React.FC<WebUIBreadcrumbProps> = (props) => {
  // A list passes its address, so the crumb back to it keeps its tab.
  const listHref: string | undefined = useLocation().state?.listHref;
  const matches = useMatches();
  // matches[0].handle.

  const { token } = useTheme();

  const { t } = useTranslation();
  const breadcrumbMatches = _.filter(matches, (match) => {
    return (
      // @ts-ignore
      !_.isEmpty(match?.handle?.labelKey) ||
      // @ts-ignore
      !_.isEmpty(match?.handle?.title)
    );
  });
  return (
    <BAIFlex
      direction="row"
      justify="between"
      align="center"
      gap="sm"
      {...props}
      style={_.merge(
        {
          height: 40,
          paddingLeft: token('--spacing-6'),
          paddingRight: token('--spacing-6'),
          borderBottom: `1px solid ${token('--color-border-emphasized')}`,
        } as React.CSSProperties,
        props.style,
      )}
      data-testid="webui-breadcrumb"
    >
      {/* PILOT-DECISION: antd `Breadcrumb items + itemRender` → Astryx
          `Breadcrumbs` + `BreadcrumbItem` children (MAPPING §4). `itemRender`
          becomes `as={AstryxRouterLink}` on the navigable items; the last crumb is
          `isCurrent` and renders as plain text, which is what `itemRender`
          hand-rolled with a `<span>`. The trailing empty "dummy_tail" item
          existed only to force antd to draw one more `/` separator — dropped
          (Astryx draws separators between items only). Font sizing comes from
          `variant="supporting"` instead of an inline `fontSizeSM`. */}
      <Breadcrumbs variant="supporting">
        {_.map(breadcrumbMatches, (match, index) => {
          const isLast = index === breadcrumbMatches.length - 1;
          const isListCrumb =
            !!listHref && toMatchPathname(listHref) === match.pathname;
          const href = isListCrumb
            ? listHref
            : // @ts-ignore
              match?.handle?.altPath || match.pathname;
          // @ts-ignore
          const title = match?.handle?.title || t(match?.handle?.labelKey);
          return isLast ? (
            <BreadcrumbItem key={match.id} isCurrent>
              {title}
            </BreadcrumbItem>
          ) : (
            <BreadcrumbItem key={match.id} href={href} as={AstryxRouterLink}>
              {title}
            </BreadcrumbItem>
          );
        })}
      </Breadcrumbs>
    </BAIFlex>
  );
};

export default WebUIBreadcrumb;
