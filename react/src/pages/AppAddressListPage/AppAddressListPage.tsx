/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AppAddressTableQuery,
  IngressFrontendFilter,
  IngressFrontendOrderBy,
} from '../../__generated__/AppAddressTableQuery.graphql';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useUrlProjectValidity } from '../../hooks/useUrlProjectValidity';
import {
  appAddressTableQuery,
  default as AppAddressTable,
} from './components/AppAddressTable';
import {
  BAICard,
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISkeleton,
  BAITextInput,
} from 'backend.ai-ui';
import { SearchIcon } from 'lucide-react';
import {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, useRelayEnvironment } from 'react-relay';
import { useParams } from 'react-router-dom';

const AppAddressListPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  const { projectName } = useParams<{ projectName: string }>();
  // The URL project, never the header's (ADR 0001): that follows only after an effect.
  const projectId = useUrlProjectValidity().resolvedId ?? '';
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);

  const page = useBAIOffsetPageStateOnSearchParam<
    IngressFrontendFilter,
    IngressFrontendOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['createdAt', 'subdomain', 'state'],
  });

  // The URL keeps its page across a project switch.
  const shownProjectName = useRef(projectName);
  const goToFirstPage = useEffectEvent(() => {
    page.setTablePaginationOption({ current: 1 });
  });
  useEffect(() => {
    if (shownProjectName.current === projectName) return;
    shownProjectName.current = projectName;
    goToFirstPage();
  }, [projectName]);

  // The filter of the URL is user input: only what the controls set is sent.
  const storedKind = page.filter?.entityType?.equals;
  const kind =
    storedKind === 'deployment' || storedKind === 'session'
      ? storedKind
      : 'ALL';
  const storedName = page.filter?.subdomain?.iContains;
  const name = typeof storedName === 'string' ? storedName : '';
  const toFilter = (
    nextKind: string,
    nextName: string,
  ): IngressFrontendFilter | null => {
    const next: IngressFrontendFilter = {
      ...(nextKind === 'ALL' ? {} : { entityType: { equals: nextKind } }),
      ...(nextName ? { subdomain: { iContains: nextName } } : {}),
    };
    return Object.keys(next).length ? next : null;
  };

  const variables: AppAddressTableQuery['variables'] = {
    projectId,
    // The largest page the server gives.
    limit: Math.min(page.variables.limit, 100),
    offset: page.variables.offset,
    filter: toFilter(kind, name),
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(variables);
  // The rows of another project are never drawn, as their links take the URL's.
  const shownVariables =
    deferredVariables.projectId === projectId ? deferredVariables : variables;
  // Reads again into the same records, so a failed read keeps what is on screen.
  const reread = () => {
    fetchQuery<AppAddressTableQuery>(
      environment,
      appAddressTableQuery,
      shownVariables,
      { fetchPolicy: 'network-only' },
    ).subscribe({
      complete: () => setNeedsRead(false),
      error: () => setNeedsRead(true),
    });
  };

  return (
    <BAICard title={t('appAddress.AppAddresses')}>
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex gap="sm" wrap="wrap">
          <BAISegmentedControl
            aria-label={t('ingressGatewayGroup.Target')}
            value={kind}
            onChange={(value) => page.setFilter(toFilter(value, name))}
          >
            <BAISegmentedControlItem value="ALL" label={t('general.All')} />
            <BAISegmentedControlItem
              value="deployment"
              label={t('ingressGatewayGroup.Deployment')}
            />
            <BAISegmentedControlItem
              value="session"
              label={t('ingressGatewayGroup.Session')}
            />
          </BAISegmentedControl>
          <BAITextInput
            aria-label={t('appAddress.SearchByName')}
            placeholder={t('appAddress.SearchByName')}
            startIcon={<SearchIcon size="1em" />}
            value={name}
            onChange={(value) => page.setFilter(toFilter(kind, value))}
            hasClear
          />
        </BAIFlex>
        <BAIErrorBoundary key={projectId} resetKeys={[shownVariables]}>
          <Suspense fallback={<BAISkeleton />}>
            <AppAddressTable
              variables={shownVariables}
              page={page}
              isLoading={shownVariables !== variables}
              needsRead={needsRead}
              onReread={reread}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAIFlex>
    </BAICard>
  );
};

export default AppAddressListPage;
