/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import IngressGroupDomainList from './IngressGroupDomainList';
import IngressGroupLinkModal from './IngressGroupLinkModal';
import IngressGroupProjectList from './IngressGroupProjectList';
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

interface IngressGroupAllowListProps {
  ingressGatewayGroupId: string;
  /** Changes when the page is read again. */
  fetchKey: string;
  /** A link was added or removed, so the counts changed. */
  onChangeCount: () => void;
}

const IngressGroupAllowList: React.FC<IngressGroupAllowListProps> = ({
  ingressGatewayGroupId,
  fetchKey,
  onChangeCount,
}) => {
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
          aria-label={t('ingressGroup.AllowTarget')}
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
            ? t('ingressGroup.AddDomain')
            : t('ingressGroup.AddProject')}
        </BAIButton>
      </BAIFlex>
      <BAIText type="secondary">{t('ingressGroup.AllowBoth')}</BAIText>
      <Suspense fallback={<BAISkeleton />}>
        {target === 'domain' ? (
          <IngressGroupDomainList
            ingressGatewayGroupId={ingressGatewayGroupId}
            fetchKey={fetchKey}
            onChangeCount={onChangeCount}
          />
        ) : (
          <IngressGroupProjectList
            ingressGatewayGroupId={ingressGatewayGroupId}
            fetchKey={fetchKey}
            onChangeCount={onChangeCount}
          />
        )}
      </Suspense>
      <BAIUnmountAfterClose>
        <IngressGroupLinkModal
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

export default IngressGroupAllowList;
