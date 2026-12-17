/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ImportImageModalEnableRegistryMutation } from '../__generated__/ImportImageModalEnableRegistryMutation.graphql';
import { ImportImageModalRegistriesQuery } from '../__generated__/ImportImageModalRegistriesQuery.graphql';
import { App } from '../app-shim';
import {
  parseImageReferenceLine,
  resolveImageReference,
  type ImageReferenceReason,
  type RegistryRow,
  type ResolvedReference,
} from '../helper/imageReferenceParser';
import { queryWithinOpenModal } from '../helper/openModalRoot';
import { useSuspenseTanQuery } from '../hooks/reactQueryAlias';
import { useCurrentScope } from '../hooks/useCurrentProject';
import { usePainKiller } from '../hooks/usePainKiller';
import {
  useScanContainerRegistryNamespace,
  type ScanError,
} from '../hooks/useScanImage';
import { BAIFormItemVisual } from './BAIFormItem';
import ContainerRegistryNamespaceModal from './ContainerRegistryNamespaceModal';
import ContainerRegistryServerModal from './ContainerRegistryServerModal';
import { Button } from '@lablup/ui-common/Button';
import { Center } from '@lablup/ui-common/Center';
import { Link } from '@lablup/ui-common/Link';
import { List, ListItem } from '@lablup/ui-common/List';
import { HStack } from '@lablup/ui-common/Stack';
import { StatusDot } from '@lablup/ui-common/StatusDot';
import { Text } from '@lablup/ui-common/Text';
import {
  borderVars,
  typeScaleVars,
} from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISkeleton,
  BAIUnmountAfterClose,
  useFetchKey,
  BAITextArea,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';
import type { IEnvironment } from 'relay-runtime';

type ImportFooterState = { hasFailure: boolean };

type LineOutcome = {
  status: 'queued' | 'pending' | 'success' | 'error';
  message?: string;
};

/** One dot language for every row; the word carries what colour cannot. */
type LineStatus = {
  variant: React.ComponentProps<typeof StatusDot>['variant'];
  label: string;
  isPulsing?: boolean;
};

const registriesQuery = graphql`
  query ImportImageModalRegistriesQuery(
    $limit: Int!
    $offset: Int!
    $domainId: UUID!
  ) {
    adminContainerRegistryNamespaces(limit: $limit, offset: $offset) {
      totalCount
      items {
        id
        entityId
        registryId
        namespace
        registry {
          registryName
          url
          type
        }
      }
    }
    # Enabled in this domain = the domain is related to the server.
    adminDomainContainerRegistries(
      filter: { domainId: { equals: $domainId } }
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        containerRegistryId
      }
    }
  }
`;

type RegistryNamespace = NonNullable<
  ImportImageModalRegistriesQuery['response']['adminContainerRegistryNamespaces']
>['items'][number];

/** A registry row of the reference parser, with the ids the scan and the domain relation need. */
type ImportRegistryRow = RegistryRow & {
  /** The namespace `entityId`. */
  entityId: string;
  /** The server `entityId`. */
  registryId: string;
};

const enableRegistryMutation = graphql`
  mutation ImportImageModalEnableRegistryMutation(
    $input: DomainContainerRegistryPairInput!
  ) {
    linkDomainContainerRegistry(input: $input) {
      id
      domainId
      containerRegistryId
    }
  }
`;

const REGISTRY_PAGE_SIZE = 100;
/** Bounds the loop if a manager ever answers a total it never reaches. */
const REGISTRY_PAGE_LIMIT = 100;

/**
 * Every registered namespace and every server the domain is related to, not
 * just the first page: the prefix match below is only as complete as this
 * list, so a row past the cap would read as "registry not registered". The
 * pages advance by `offset` until both lists reach their `totalCount`.
 */
const fetchAllRegistries = async (
  environment: IEnvironment,
  domainId: string,
): Promise<{
  namespaces: Array<RegistryNamespace>;
  enabledNamespaceIds: Array<string>;
}> => {
  const namespaces: Array<RegistryNamespace> = [];
  const enabledNamespaceIds: Array<string> = [];
  for (let page = 0; page < REGISTRY_PAGE_LIMIT; page++) {
    const offset = page * REGISTRY_PAGE_SIZE;
    const data: ImportImageModalRegistriesQuery['response'] | undefined =
      await fetchQuery<ImportImageModalRegistriesQuery>(
        environment,
        registriesQuery,
        { limit: REGISTRY_PAGE_SIZE, offset, domainId },
        { fetchPolicy: 'network-only' },
      ).toPromise();
    namespaces.push(...(data?.adminContainerRegistryNamespaces.items ?? []));
    enabledNamespaceIds.push(
      ..._.map(
        data?.adminDomainContainerRegistries.items,
        'containerRegistryId',
      ),
    );
    if (
      offset + REGISTRY_PAGE_SIZE >=
        (data?.adminContainerRegistryNamespaces.totalCount ?? 0) &&
      offset + REGISTRY_PAGE_SIZE >=
        (data?.adminDomainContainerRegistries.totalCount ?? 0)
    ) {
      break;
    }
  }
  return { namespaces, enabledNamespaceIds };
};

export interface ImportImageModalProps extends Omit<BAIModalProps, 'onOk'> {
  onRequestClose: () => void;
  /** Canonicals the manager accepted, in submission order. */
  onAdded?: (added: Array<string>) => void;
}

const MODAL_MAX_HEIGHT = 'calc(100dvh - var(--spacing-12) * 2)';

/** The catalog page that lists a repository's tags, for a tag-less NGC paste. */
const ngcTagsUrl = (remotePath: string | null) => {
  const segments = (remotePath ?? '').split('/');
  if (segments.length < 2) return null;
  const [org, ...rest] = segments;
  const name = rest.pop();
  return `https://catalog.ngc.nvidia.com/orgs/${org}/${rest[0] ?? '-'}/containers/${name}/-/tags`;
};

const styles = stylex.create({
  row: {
    // Astryx ListItem's :last-child divider suppression is a shorthand that
    // loses to its own longhands in StyleX -- re-suppress it here (FR-3893).
    alignItems: 'flex-start',
    borderBlockEndWidth: {
      default: borderVars['--border-width'],
      ':last-child': 0,
    },
  },
  // Centres the 8px dot on the label's first line, however far the
  // description below it wraps.
  marker: {
    minHeight: `calc(${typeScaleVars['--text-body-size']} * ${typeScaleVars['--text-body-leading']})`,
  },
  // A canonical has no break opportunity of its own, so without this it
  // overruns the row and collides with the end-aligned actions.
  canonical: {
    overflowWrap: 'anywhere',
  },
});

const ImportImageModalContent: React.FC<{
  onRequestClose: () => void;
  onAdded?: (added: Array<string>) => void;
  isSubmitting: boolean;
  onSubmittingChange: (isSubmitting: boolean) => void;
  /** Keys this open's registry list, so a reopen never reuses an earlier one. */
  openedAt: number;
  /** The modal's own footer runs the import, so the content hands it over. */
  submitRef: React.RefObject<(() => void) | null>;
  onFooterStateChange: (state: ImportFooterState) => void;
}> = ({
  onRequestClose,
  onAdded,
  isSubmitting,
  onSubmittingChange,
  openedAt,
  submitRef,
  onFooterStateChange,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const painKiller = usePainKiller();
  const { domainId } = useCurrentScope();

  const [text, setText] = useState('');
  // An empty field is only an error once the reader has tried to import.
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, LineOutcome>>({});
  /** Every canonical the manager accepted, across the first run and retries. */
  const [addedCanonicals, setAddedCanonicals] = useState<Array<string>>([]);
  /**
   * The registry a line names that is not registered. The server comes first
   * when its host is new, then the namespace the line names.
   */
  const [prefilledRegistry, setPrefilledRegistry] = useState<{
    step: 'server' | 'namespace';
    host: string;
    url: string;
    namespace?: string;
    registryId?: string;
  } | null>(null);

  const [registryFetchKey, updateRegistryFetchKey] = useFetchKey();
  const [, startRegistryTransition] = useTransition();
  const deferredRegistryFetchKey = useDeferredValue(registryFetchKey);

  const relayEnvironment = useRelayEnvironment();
  // The fetch key is part of the cache key, so a refresh is a new entry
  // rather than react-query staleness; nothing else may re-run the page loop.
  const { data: registryData } = useSuspenseTanQuery({
    queryKey: [
      'ImportImageModalRegistries',
      openedAt,
      deferredRegistryFetchKey,
    ],
    queryFn: () => fetchAllRegistries(relayEnvironment, domainId),
    staleTime: Infinity,
  });

  const namespaceNodes = _.filter(
    registryData.namespaces,
    (node) => !!node.registry?.registryName,
  );
  const enabledNamespaceIds = new Set(registryData.enabledNamespaceIds);
  // Images of a registry the domain does not allow register fine but stay out
  // of the domain's image list (manager `ImageAccessCriteria`).
  const isEnabledInDomain = (registryRow: { entityId?: string | null }) =>
    registryRow.entityId != null &&
    enabledNamespaceIds.has(registryRow.entityId);

  const [commitEnableRegistry, isInFlightEnableRegistry] =
    useMutation<ImportImageModalEnableRegistryMutation>(enableRegistryMutation);
  const refreshRegistries = () =>
    startRegistryTransition(() => updateRegistryFetchKey());
  // Same write as the Enabled switch on the Registries tab: one relation pair,
  // not a rewrite of the whole list.
  const enableInDomain = (registryRow: { entityId?: string | null }) => {
    if (isEnabledInDomain(registryRow) || registryRow.entityId == null) {
      refreshRegistries();
      return;
    }
    commitEnableRegistry({
      variables: {
        input: {
          domainId,
          containerRegistryId: registryRow.entityId,
        },
      },
      onCompleted: (_res, errors) => {
        if (errors && errors.length > 0) {
          message.error(errors[0]?.message || t('dialog.ErrorOccurred'));
        } else {
          message.success({
            key: 'registry-enabled',
            content: t('registry.RegistryTurnedOn'),
          });
        }
        refreshRegistries();
      },
      onError: (error) => {
        // A Relay error carries the server's `errors` on `source`.
        message.error(
          'source' in error ? getErrorMessage(error) : describeError(error),
        );
        refreshRegistries();
      },
    });
  };
  const registries: Array<ImportRegistryRow> = namespaceNodes.map((node) => ({
    registry_name: node.registry?.registryName ?? '',
    project: node.namespace || null,
    entityId: node.entityId,
    registryId: node.registryId,
  }));

  // A host already registered under another namespace is a server already, so
  // only the namespace is added.
  const prefillForHost = (host: string, namespace?: string) => {
    const sibling = namespaceNodes.find(
      (node) => node.registry?.registryName === host,
    );
    return {
      step: sibling ? ('namespace' as const) : ('server' as const),
      host,
      url: sibling?.registry?.url ?? `https://${host}`,
      namespace,
      registryId: sibling?.registryId,
    };
  };

  // Position *and* text: the canonical alone collides when the same reference
  // is pasted twice, so two rows would share one outcome; the position alone
  // would hand a stale outcome to whatever line slides into that index.
  const lines = text.split('\n').map((raw, index) => ({
    key: `${index}:${raw}`,
    raw,
    resolved: resolveImageReference(
      parseImageReferenceLine(
        raw,
        registries.map((row) => row.registry_name),
      ),
      registries,
    ),
  }));
  const previewLines = lines.filter(
    ({ resolved }) => resolved.kind !== 'blank',
  );
  // Succeeded lines leave the text area for the locked list below, so whatever
  // is still in `previewLines` is by definition unsubmitted or failed.
  const pendingLines = previewLines.filter(
    ({ resolved }) => resolved.submittable,
  );
  const hasBlockedLine = previewLines.some(
    ({ resolved }) => !resolved.submittable,
  );
  const hasFailure = _.some(outcomes, (outcome) => outcome.status === 'error');
  const canSubmit = pendingLines.length > 0 && !hasBlockedLine;

  const scanNamespace = useScanContainerRegistryNamespace();
  // The polling stops when the modal unmounts.
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    return () => controller.abort();
  }, []);

  // Resolves to `null` on success, or to the line's failure message. A
  // transport failure (timeout, 5xx) is described by `describeError` too.
  const scanImage = async (resolved: ResolvedReference) => {
    // A submittable reference has exactly one matched registry row, and the
    // reference is read relative to its namespace.
    const row = resolved.matchedRegistries[0] as ImportRegistryRow;
    try {
      await scanNamespace({
        namespaceId: row.entityId,
        reference: `${resolved.imageName}:${resolved.tag}`,
        signal: abortRef.current?.signal,
      });
      return null;
    } catch (error) {
      if ((error as ScanError).isAborted) throw error;
      return describeScanError(error as ScanError);
    }
  };

  const describeReason = (resolved: ResolvedReference) => {
    const reasons: Record<ImageReferenceReason, string> = {
      tag_required: t('environment.ImportImageTagRequired'),
      digest_unsupported: t('environment.ImportImageDigestUnsupported'),
      scheme_in_canonical: t('environment.ImportImageSchemeNotAllowed'),
      host_required: t('environment.ImportImageHostRequired'),
      registry_not_registered: t(
        'environment.ImportImageRegistryNotRegistered',
        {
          registry: resolved.registryHost ?? '',
        },
      ),
      registry_ambiguous: t('environment.ImportImageRegistryAmbiguous', {
        registries: resolved.matchedRegistries
          .map((row) =>
            [row.registry_name, row.project].filter(Boolean).join('/'),
          )
          .join(', '),
      }),
      invalid_tag: t('environment.ImportImageInvalidTag'),
      invalid_reference: t('environment.ImportImageInvalidReference'),
      empty_image_name: t('environment.ImportImageEmptyImageName'),
      ngc_not_a_container: t('environment.ImportImageNotAContainer'),
      ngc_url_unparseable: t('environment.ImportImageUnreadableCatalogUrl'),
    };
    return resolved.reason ? reasons[resolved.reason] : null;
  };

  // A scan that ends `SUCCEEDED` with no image written is a tag the registry
  // does not have (`skipped`) or an image it could not read (`failed`); one
  // that ends `FAILED` or does not end in time is reported as such.
  const describeScanError = (error: ScanError) => {
    if (error.noImage === 'skipped') {
      return t('environment.ImageNotFoundInRegistry');
    }
    if (error.noImage === 'failed') {
      return t('environment.ImageScanReadFailed');
    }
    if (error.scanState === 'FAILED') {
      return t('environment.ImportImageScanFailedOnServer');
    }
    if (error.isTimeout) {
      return t('environment.ImportImageScanTimedOut');
    }
    return describeError(error);
  };

  // Called from a `catch`, so it must never throw and must always return
  // something the reader can act on.
  const describeError = (error: any) => {
    const statusCode = error?.statusCode;
    if (statusCode === 403) {
      return t('environment.ImportImageRequiresSuperadmin');
    }
    // `client.ts` stamps 408 on both its own 30s deadline and a user abort;
    // the manager keeps scanning either way, so a retry is safe.
    if (statusCode === 408) {
      return t('environment.ImportImageScanTimedOut');
    }
    if (_.isNumber(statusCode) && statusCode >= 500 && statusCode <= 599) {
      return t('environment.ImportImageScanFailedOnServer');
    }
    const title = _.isString(error?.title) ? error.title : undefined;
    const relieved = title ? painKiller.relieve(title) : undefined;
    return (
      relieved ||
      title ||
      (error?.isError ? error?.message : undefined) ||
      t('error.UnexpectedError')
    );
  };

  // The `finally` is the whole point: anything that throws past the per-line
  // `catch` — `describeError`, `onAdded`, a toast — would otherwise leave the
  // button loading and the modal undismissable forever (FR-3940).
  const handleAdd = async () => {
    onSubmittingChange(true);
    try {
      const runOutcomes: Record<string, LineOutcome> = {};
      const addedInThisRun: Array<string> = [];
      const remainingRawLines: Array<string> = [];
      // Failures re-keyed to the keys the rebuilt text area will produce:
      // dropping the succeeded lines renumbers everything below them.
      const nextOutcomes: Record<string, LineOutcome> = {};

      // The whole batch is marked before the first request, so a reader can
      // see what is still coming during a scan that takes tens of seconds.
      for (const { key, resolved } of lines) {
        if (resolved.submittable && resolved.canonical) {
          runOutcomes[key] = { status: 'queued' };
        }
      }
      setOutcomes({ ...runOutcomes });

      for (const { key, raw, resolved } of lines) {
        const canonical = resolved.canonical;
        if (!resolved.submittable || !canonical) {
          remainingRawLines.push(raw);
          continue;
        }
        runOutcomes[key] = { status: 'pending' };
        setOutcomes({ ...runOutcomes });
        let failure: string | null;
        try {
          failure = await scanImage(resolved);
        } catch (error) {
          // The modal unmounted: stop without reporting anything.
          if ((error as ScanError)?.isAborted) return;
          failure = describeError(error);
        }
        if (failure === null) {
          runOutcomes[key] = { status: 'success' };
          addedInThisRun.push(canonical);
        } else {
          runOutcomes[key] = { status: 'error', message: failure };
          nextOutcomes[`${remainingRawLines.length}:${raw}`] = {
            status: 'error',
            message: failure,
          };
          remainingRawLines.push(raw);
        }
        setOutcomes({ ...runOutcomes });
      }

      // Succeeded lines are locked: out of the editable text and into the list
      // below. A retry therefore submits only what is left. The locked list is
      // a set of images, so a reference pasted twice locks once.
      const cumulative = _.union(addedCanonicals, addedInThisRun);
      setAddedCanonicals(cumulative);
      setText(remainingRawLines.join('\n'));
      setOutcomes(nextOutcomes);

      if (addedInThisRun.length > 0) {
        onAdded?.(_.uniq(addedInThisRun));
      }
      if (!_.some(remainingRawLines, (raw) => raw.trim().length > 0)) {
        message.success({
          key: 'images-added',
          content: t('environment.ImagesSuccessfullyAdded', {
            count: cumulative.length,
          }),
        });
        onRequestClose();
      }
    } finally {
      onSubmittingChange(false);
    }
  };

  // `handleAdd` describes every per-line failure itself, so a rejection here is
  // the loop breaking; a bare `void` would leave the user with no word at all.
  const submit = () => {
    setHasTriedSubmit(true);
    if (!canSubmit) {
      // The errored items render on this state change, so look one frame later.
      // A long preview keeps its blocked lines far below the item's label, so
      // the first blocked line is the target when there is one.
      requestAnimationFrame(() => {
        (
          queryWithinOpenModal('[data-import-blocked="true"]') ??
          queryWithinOpenModal('.uic-form-item[data-status="error"]')
        )?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    handleAdd().catch((error) => {
      message.error({
        key: 'import-image-failed',
        content: describeError(error),
      });
    });
  };
  useEffect(() => {
    submitRef.current = submit;
  });
  const reportFooterState = useEffectEvent(() =>
    onFooterStateChange({ hasFailure }),
  );
  useEffect(() => {
    reportFooterState();
  }, [hasFailure]);

  const describeStatus = (
    outcome: LineOutcome | undefined,
    submittable: boolean,
  ): LineStatus => {
    if (outcome?.status === 'success') {
      return {
        variant: 'success' as const,
        label: t('environment.ImportImageAdded'),
      };
    }
    if (outcome?.status === 'error') {
      return {
        variant: 'error' as const,
        label: t('environment.ImportImageFailed'),
      };
    }
    if (outcome?.status === 'pending') {
      return {
        variant: 'accent' as const,
        label: t('environment.ImportImageScanning'),
        isPulsing: true,
      };
    }
    if (outcome?.status === 'queued') {
      return {
        variant: 'neutral' as const,
        label: t('environment.ImportImageQueued'),
      };
    }
    return submittable
      ? { variant: 'accent' as const, label: t('environment.ImportImageReady') }
      : {
          variant: 'error' as const,
          label: t('environment.ImportImageNeedsAttention'),
        };
  };

  const isReferencesMissing =
    hasTriedSubmit && pendingLines.length === 0 && !hasBlockedLine;
  const blockedLineCount = previewLines.filter(
    ({ resolved }) => !resolved.submittable,
  ).length;

  const renderMarker = (status: LineStatus) => (
    <Center isInline xstyle={styles.marker}>
      <StatusDot
        variant={status.variant}
        label={status.label}
        isPulsing={status.isPulsing}
      />
    </Center>
  );

  const importedStatus = describeStatus({ status: 'success' }, true);

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFormItemVisual
        label={t('environment.ImportImageReferences')}
        // An explicit `help` outranks `errors`, so it steps aside for one.
        help={
          isReferencesMissing ? undefined : t('environment.ImportImageDesc')
        }
        required
        requiredMarkType="optional"
        status={isReferencesMissing ? 'error' : ''}
        errors={
          isReferencesMissing
            ? [t('environment.ImportImageReferencesRequired')]
            : undefined
        }
        style={{ marginBottom: 0 }}
      >
        <BAITextArea
          aria-label={t('environment.ImportImageReferences')}
          placeholder={t('environment.ImportImagePlaceholder')}
          rows={5}
          value={text}
          disabled={isSubmitting}
          onChange={(value) => setText(value)}
        />
      </BAIFormItemVisual>
      {addedCanonicals.length > 0 || previewLines.length > 0 ? (
        // Imported lines and pending ones share one list, so a line stays in
        // the single place the reader already looked.
        <BAIFormItemVisual
          label={t('environment.ImportImagePreview')}
          required
          requiredMarkType="optional"
          status={blockedLineCount > 0 ? 'error' : ''}
          errors={
            blockedLineCount > 0
              ? [
                  t('environment.ImportImageLinesBlocked', {
                    count: blockedLineCount,
                  }),
                ]
              : undefined
          }
          style={{ marginBottom: 0 }}
        >
          <List density="compact" hasDividers>
            {addedCanonicals.map((canonical) => (
              <ListItem
                key={`added-${canonical}`}
                data-testid="import-image-added-row"
                xstyle={styles.row}
                startContent={renderMarker(importedStatus)}
                label={
                  <Text type="code" hasStrikethrough xstyle={styles.canonical}>
                    {canonical}
                  </Text>
                }
                description={
                  <Text type="supporting">{importedStatus.label}</Text>
                }
              />
            ))}
            {previewLines.map(({ key, raw, resolved }) => {
              const outcome = outcomes[key];
              // A submittable reference has exactly one matched registry (an
              // ambiguous one is blocked above), so that row is the one the
              // domain must allow.
              const matchedRow = resolved
                .matchedRegistries[0] as ImportRegistryRow;
              const disabledRegistry =
                resolved.submittable &&
                resolved.registryHost &&
                outcome?.status !== 'success' &&
                !isEnabledInDomain(matchedRow)
                  ? resolved.registryHost
                  : null;
              const disabledRegistryRow = disabledRegistry ? matchedRow : null;
              const status: LineStatus =
                disabledRegistry && !outcome
                  ? {
                      variant: 'warning',
                      label: t('environment.ImportImageNeedsAttention'),
                    }
                  : describeStatus(outcome, resolved.submittable);
              const isBlocking =
                !resolved.submittable || outcome?.status === 'error';
              const metaText = resolved.imageName
                ? [
                    resolved.project ?? t('environment.ImportImageNoProject'),
                    resolved.imageName,
                    resolved.tag || t('environment.ImportImageNoTag'),
                  ].join(' / ')
                : null;
              // The server's word is the newer fact, so it displaces the
              // client-side reason rather than stacking under it.
              const detailText =
                outcome?.message ??
                describeReason(resolved) ??
                (disabledRegistry
                  ? t('environment.ImportImageRegistryDisabledInDomain', {
                      registry: disabledRegistry,
                    })
                  : null);
              const tagsUrl =
                resolved.reason === 'tag_required' &&
                resolved.kind === 'ngc-url'
                  ? ngcTagsUrl(resolved.remotePath)
                  : null;
              const unregisteredHost =
                resolved.reason === 'registry_not_registered'
                  ? resolved.registryHost
                  : null;
              return (
                <ListItem
                  key={key}
                  data-import-blocked={!resolved.submittable || undefined}
                  xstyle={styles.row}
                  startContent={renderMarker(status)}
                  label={
                    <Text
                      type="code"
                      hasStrikethrough={outcome?.status === 'success'}
                      xstyle={styles.canonical}
                    >
                      {resolved.canonical ?? raw.trim()}
                    </Text>
                  }
                  description={
                    // "Status: why" when there is something to say, else
                    // "Status: project / image / tag".
                    <Text type="supporting">
                      {status.label}
                      {detailText ? (
                        <>
                          {': '}
                          <Text
                            type="supporting"
                            color={isBlocking ? 'danger' : 'primary'}
                          >
                            {detailText}
                          </Text>
                        </>
                      ) : metaText ? (
                        `: ${metaText}`
                      ) : null}
                    </Text>
                  }
                  endContent={
                    tagsUrl || unregisteredHost || disabledRegistry ? (
                      <HStack gap={2} align="center">
                        {tagsUrl ? (
                          <Link
                            href={tagsUrl}
                            target="_blank"
                            rel="noreferrer"
                            size="sm"
                          >
                            {t('environment.ImportImageOpenCatalogTags')}
                          </Link>
                        ) : null}
                        {unregisteredHost ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<PlusIcon size="1em" />}
                            label={t('registry.AddRegistry')}
                            onClick={() =>
                              setPrefilledRegistry(
                                prefillForHost(
                                  unregisteredHost,
                                  resolved.remotePath?.split('/')[0],
                                ),
                              )
                            }
                          />
                        ) : null}
                        {disabledRegistryRow ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            label={t('environment.ImportImageEnableRegistry')}
                            isLoading={isInFlightEnableRegistry}
                            isDisabled={isSubmitting}
                            onClick={() => enableInDomain(disabledRegistryRow)}
                          />
                        ) : null}
                      </HStack>
                    ) : null
                  }
                />
              );
            })}
          </List>
        </BAIFormItemVisual>
      ) : null}
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ContainerRegistryServerModal
            open={prefilledRegistry?.step === 'server'}
            initialValues={{
              registryName: prefilledRegistry?.host,
              url: prefilledRegistry?.url,
            }}
            centered={false}
            onOk={(_type, server) => {
              if (!prefilledRegistry || !server) {
                setPrefilledRegistry(null);
                refreshRegistries();
                return;
              }
              message.success({
                key: 'registry-added',
                content: t('registry.RegistrySuccessfullyAdded'),
              });
              // The namespace the line names comes next, in the new server.
              setPrefilledRegistry({
                ...prefilledRegistry,
                step: 'namespace',
                registryId: server.entityId,
              });
            }}
            onCancel={() => setPrefilledRegistry(null)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ContainerRegistryNamespaceModal
            open={prefilledRegistry?.step === 'namespace'}
            initialValues={{
              registryId: prefilledRegistry?.registryId,
              namespace: prefilledRegistry?.namespace,
            }}
            centered={false}
            onOk={(type, namespace) => {
              setPrefilledRegistry(null);
              if (type === 'create') {
                message.success({
                  key: 'registry-added',
                  content: t('registry.RegistrySuccessfullyAdded'),
                });
                // Enabled here too, or its images would import into a list that
                // cannot show them; the refresh re-resolves every line it names.
                if (namespace?.entityId) {
                  enableInDomain({ entityId: namespace.entityId });
                  return;
                }
              }
              refreshRegistries();
            }}
            onCancel={() => setPrefilledRegistry(null)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </BAIFlex>
  );
};

const ImportImageModal: React.FC<ImportImageModalProps> = ({
  onRequestClose,
  onAdded,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  // Owned here, not in the content: a dismissal mid-run unmounts the content
  // through `BAIUnmountAfterClose` while its request loop is still going.
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Held here, outside the Suspense boundary: state in the suspending content
  // is thrown away on every retry, so a nonce there would never settle.
  const [openedAt] = useState(() => Date.now());
  const submitRef = useRef<(() => void) | null>(null);
  const [footerState, setFooterState] = useState<ImportFooterState>({
    hasFailure: false,
  });

  return (
    <BAIModal
      {...baiModalProps}
      title={t('environment.ImportImageFromRegistry')}
      width={720}
      // Astryx caps a standard dialog at 75dvh; let it grow to the viewport
      // less an inset so long batches scroll in the body, not the page.
      maxHeight={MODAL_MAX_HEIGHT}
      okText={
        footerState.hasFailure
          ? t('environment.ImportImageRetryFailed')
          : t('environment.ImportImage')
      }
      okButtonProps={{ disabled: isSubmitting }}
      confirmLoading={isSubmitting}
      onOk={() => submitRef.current?.()}
      cancelText={t('button.Cancel')}
      maskClosable={false}
      onCancel={() => onRequestClose()}
    >
      {/* The registry query lives in the content so the header stays on
          screen while it loads. */}
      <Suspense fallback={<BAISkeleton rows={5} />}>
        <ImportImageModalContent
          onRequestClose={onRequestClose}
          onAdded={onAdded}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
          openedAt={openedAt}
          submitRef={submitRef}
          onFooterStateChange={setFooterState}
        />
      </Suspense>
    </BAIModal>
  );
};

export default ImportImageModal;
