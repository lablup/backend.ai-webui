/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import IngressGatewayGroupDomainList from './IngressGatewayGroupDomainList';
import IngressGatewayGroupLinkModal from './IngressGatewayGroupLinkModal';
import IngressGatewayGroupProjectList from './IngressGatewayGroupProjectList';
import {
  BAIButton,
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISkeleton,
  BAIText,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import { PlusIcon } from 'lucide-react';
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

const targetParser = parseAsStringLiteral(['domain', 'project']).withDefault(
  'domain',
);

interface IngressGatewayGroupAllowListProps {
  ingressGatewayGroupId: string;
  /** Changes when the page is read again. */
  fetchKey: string;
  /** A link was added or removed, so the counts changed. */
  onChangeCount: () => void;
}

const IngressGatewayGroupAllowList: React.FC<
  IngressGatewayGroupAllowListProps
> = ({ ingressGatewayGroupId, fetchKey, onChangeCount }) => {
  'use memo';
  const { t } = useTranslation();
  // `current` is the table's page, which starts over on a switch.
  const [{ target }, setQueryParams] = useQueryStates(
    { target: targetParser, current: parseAsInteger },
    { history: 'replace' },
  );
  const [isAdding, setIsAdding] = useState(false);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAISegmentedControl
          aria-label={t('ingressGatewayGroup.AllowTarget')}
          value={target}
          onChange={(value) =>
            setQueryParams({
              target: value === 'project' ? 'project' : 'domain',
              current: null,
            })
          }
        >
          <BAISegmentedControlItem
            value="domain"
            label={t('credential.Domain')}
          />
          <BAISegmentedControlItem
            value="project"
            label={t('general.Project')}
          />
        </BAISegmentedControl>
        <BAIButton
          type="primary"
          icon={<PlusIcon />}
          onClick={() => setIsAdding(true)}
        >
          {target === 'domain'
            ? t('ingressGatewayGroup.AddDomain')
            : t('ingressGatewayGroup.AddProject')}
        </BAIButton>
      </BAIFlex>
      <BAIText type="secondary">{t('ingressGatewayGroup.AllowBoth')}</BAIText>
      <Suspense fallback={<BAISkeleton />}>
        {target === 'domain' ? (
          <IngressGatewayGroupDomainList
            ingressGatewayGroupId={ingressGatewayGroupId}
            fetchKey={fetchKey}
            onChangeCount={onChangeCount}
          />
        ) : (
          <IngressGatewayGroupProjectList
            ingressGatewayGroupId={ingressGatewayGroupId}
            fetchKey={fetchKey}
            onChangeCount={onChangeCount}
          />
        )}
      </Suspense>
      <BAIUnmountAfterClose>
        <IngressGatewayGroupLinkModal
          open={isAdding}
          target={target}
          ingressGatewayGroupId={ingressGatewayGroupId}
          onLinked={onChangeCount}
          onRequestClose={() => setIsAdding(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default IngressGatewayGroupAllowList;
