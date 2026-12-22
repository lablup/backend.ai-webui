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
import { useMatches } from 'react-router-dom';

interface WebUIBreadcrumbProps extends BAIFlexProps {}
const WebUIBreadcrumb: React.FC<WebUIBreadcrumbProps> = (props) => {
  // const location = useLocation();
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
      <Breadcrumbs variant="supporting">
        {_.map(breadcrumbMatches, (match, index) => {
          const isLast = index === breadcrumbMatches.length - 1;
          const href =
            // @ts-ignore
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
