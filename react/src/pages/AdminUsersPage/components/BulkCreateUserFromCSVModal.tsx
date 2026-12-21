/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  BulkCreateUserFromCSVModalMutation,
  CreateUserInput,
  UserRole,
} from '../../../__generated__/BulkCreateUserFromCSVModalMutation.graphql';
import type { BulkCreateUserFromCSVModalPoliciesQuery } from '../../../__generated__/BulkCreateUserFromCSVModalPoliciesQuery.graphql';
import type { BulkCreateUserFromCSVModalProjectsQuery } from '../../../__generated__/BulkCreateUserFromCSVModalProjectsQuery.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import BAIPanelItem from '../../../components/BAIPanelItem';
import { passwordPattern } from '../../../components/LoginFormPanel';
import UserResourcePolicySelect from '../../../components/UserResourcePolicySelect';
import { Form } from '../../../form-engine';
import {
  CanonicalUserColumn,
  RawUserRow,
  TEMPLATE_CSV,
  extractRawUserRows,
  findMissingRequiredColumns,
  mapUserCSVColumns,
  mergeColumnAliases,
  parseBoolean,
} from '../../../helper/bulkUserCSV';
import { downloadBlob, parseCSV } from '../../../helper/csv-util';
import { useCurrentDomain } from '../../../hooks';
import { useIsSuperAdmin } from '../../../hooks/useIsDomainAdmin';
import {
  BulkCreateUserErrorModal,
  toFailedUserCreations,
  type FailedUserCreation,
} from './BulkCreateUserFailure';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { VStack } from '@lablup/ui-common/VStack';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminProjectSelect,
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIQuestionIconWithTooltip,
  BAIRowWrapWithDividers,
  BAISkeleton,
  BAITable,
  BAIText,
  tokenColorForTagColor,
  useBAILogger,
  cssLengthToPx,
  BAICheckboxInput,
  BAIFileInput,
  BAISwitch,
  BAITextArea,
  BAITextInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Download,
  FileText,
  Plus,
  RotateCw,
  Trash,
} from 'lucide-react';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

// ─── Constants ───────────────────────────────────────────────────────────────

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

// Both CSV statuses are made of the two fields a new user has.
const statusToFields: Record<
  string,
  Pick<CreateUserInput, 'isActive' | 'emailVerified'>
> = {
  active: { isActive: true },
  inactive: { isActive: false },
  'before-verification': { isActive: false, emailVerified: false },
};

const roleToV2: Record<string, UserRole> = {
  user: 'USER',
  superadmin: 'SUPERADMIN',
  monitor: 'MONITOR',
};

const PAGE_LIMIT = 100;

// Column aliases, the template, parseBoolean, and the header-recognition /
// required-column / row-extraction helpers live in ../helper/bulkUserCSV so the
// export-CSV handling can be unit tested in isolation.

// ─── Types ───────────────────────────────────────────────────────────────────

interface GlobalDefaults {
  projectIds: string[];
  /** UUID of the resource policy; empty leaves it to the server default. */
  resourcePolicyId: string;
  description: string;
  defaultPassword: string;
  needPasswordChange: boolean;
}

interface ValidatedRow {
  key: number;
  lineNumber: number;
  email: string;
  username: string;
  password: string;
  fullName: string;
  role: string;
  status: string;
  description: string;
  needPasswordChange: boolean;
  /** The policy name; empty when neither the CSV nor a default names one. */
  resourcePolicy: string;
  projectName: string;
  fromDefaults: Record<string, true>;
  fieldErrors: Record<string, string>;
  /** Shown on the row; the row is still created. */
  fieldWarnings: Record<string, string>;
  isValid: boolean;
}

// ─── Props ───────────────────────────────────────────────────────────────────

interface BulkCreateUserFromCSVModalProps extends Omit<
  BAIModalProps,
  'footer' | 'onCancel' | 'title'
> {
  onRequestClose: (success: boolean) => void;
}

// ─── Component ───────────────────────────────────────────────────────────────

const BulkCreateUserFromCSVModal: React.FC<BulkCreateUserFromCSVModalProps> = ({
  onRequestClose,
  afterClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const { id: currentDomainId } = useCurrentDomain();
  // The resource policy list is an admin search. A domain admin reads the
  // projects of the own domain, and the policy names are not validated.
  const isSuperAdmin = useIsSuperAdmin();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [rawRows, setRawRows] = useState<RawUserRow[]>([]);
  // Canonical names of the columns actually present in the uploaded CSV header.
  // Drives which columns appear in the preview table and which optional fields
  // are sent to the mutation — fields whose column is absent are left to the
  // global defaults or sent as null, never fabricated.
  const [presentColumns, setPresentColumns] = useState<
    Set<CanonicalUserColumn>
  >(new Set());
  const [globalDefaults, setGlobalDefaults] = useState<GlobalDefaults>({
    projectIds: [],
    resourcePolicyId: '',
    description: '',
    defaultPassword: '',
    needPasswordChange: false,
  });
  const [onlyErrors, setOnlyErrors] = useState(false);
  // Users the server refused to create. Reported inside the generated-keypair
  // result modal when some users were created, or in a standalone modal over
  // the preview when none were.
  const [failedUsers, setFailedUsers] = useState<FailedUserCreation[]>([]);
  // The server's actual created count from the LAST submit. Not derived from
  // client stats — the server may reject rows the client considered valid.
  // Per-attempt on purpose: it labels that attempt's failure report
  // ("Success: n, Failed: m"), so a retry must overwrite it, and `resetState`
  // (which the Remove File button also runs) clears it with the rest of the
  // loaded file.
  const [createdCount, setCreatedCount] = useState(0);
  // Whether any user reached the backend during this modal session. Separate
  // from `createdCount` because that one is per-attempt AND file-scoped:
  // retrying with 0 successes, or removing the file, would otherwise reset it
  // to 0 and make the close paths below report "nothing created" even though
  // an earlier submit did create users. Monotonic, deliberately NOT part of
  // `resetState` — removing the file does not un-create them. The modal is
  // unmounted on close (BAIUnmountAfterClose), so the next session starts from
  // false. Mirrors `AssignRoleModal`'s `hasAssignedAny`.
  const [hasCreatedAny, setHasCreatedAny] = useState(false);
  // The projects of the current domain, used to map project name <-> id. The
  // UI (preview, selectors) works with names; only the mutation uses ids.
  const [projectList, setProjectList] = useState<
    ReadonlyArray<{ id: string; name: string }>
  >([]);
  // Whether the project list has finished loading. Project-name validation is
  // skipped until this is true so rows are not transiently flagged as
  // "unknown project" while the fetch is in flight.
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  // The resource policies, used to map the policy name of the CSV <-> id.
  const [policyList, setPolicyList] = useState<
    ReadonlyArray<{ id: string; name: string }>
  >([]);
  const [policiesLoaded, setPoliciesLoaded] = useState(false);

  const relayEnvironment = useRelayEnvironment();

  const [commitBulkCreateUsers, isInFlight] =
    useMutation<BulkCreateUserFromCSVModalMutation>(graphql`
      mutation BulkCreateUserFromCSVModalMutation(
        $input: PartialBulkCreateUserInput!
      ) {
        partialBulkCreateUser(input: $input) {
          successes {
            id
            email
          }
          failed {
            index
            message
          }
        }
      }
    `);

  // Imperative queries used to resolve project and policy names to ids.
  const projectsQuery = graphql`
    query BulkCreateUserFromCSVModalProjectsQuery(
      $domainId: UUID!
      $limit: Int!
      $offset: Int!
      $isSuperAdmin: Boolean!
      $scope: ProjectScope!
    ) {
      adminProjects(
        filter: { domainId: { equals: $domainId }, type: { equals: GENERAL } }
        orderBy: [{ name: ASC }]
        limit: $limit
        offset: $offset
      ) @include(if: $isSuperAdmin) {
        totalCount
        items {
          entityId
          name
        }
      }
      scopedProjects(
        scope: $scope
        filter: { type: { equals: GENERAL } }
        orderBy: [{ name: ASC }]
        limit: $limit
        offset: $offset
      ) @skip(if: $isSuperAdmin) {
        totalCount
        items {
          entityId
          name
        }
      }
    }
  `;
  const policiesQuery = graphql`
    query BulkCreateUserFromCSVModalPoliciesQuery($limit: Int!, $offset: Int!) {
      adminResourcePolicies(
        orderBy: [{ name: ASC }]
        limit: $limit
        offset: $offset
      ) {
        totalCount
        items {
          entityId
          name
        }
      }
    }
  `;

  // Reads every page of an offset list.
  const fetchAllPages = async <TItem,>(
    fetchPage: (
      offset: number,
    ) => Promise<{ totalCount: number; items: ReadonlyArray<TItem> } | null>,
  ) => {
    const all: TItem[] = [];
    for (;;) {
      const page = await fetchPage(all.length);
      if (!page || page.items.length === 0) break;
      all.push(...page.items);
      if (all.length >= page.totalCount) break;
    }
    return all;
  };

  const loadProjects = useEffectEvent(() => {
    fetchAllPages(async (offset) => {
      const result = await fetchQuery<BulkCreateUserFromCSVModalProjectsQuery>(
        relayEnvironment,
        projectsQuery,
        {
          domainId: currentDomainId,
          limit: PAGE_LIMIT,
          offset,
          isSuperAdmin,
          scope: { domainIds: [currentDomainId] },
        },
        { fetchPolicy: 'store-or-network' },
      ).toPromise();
      return result?.adminProjects ?? result?.scopedProjects ?? null;
    })
      .then((projects) => {
        setProjectList(
          projects.map((project) => ({
            id: project.entityId,
            name: project.name,
          })),
        );
        // Only mark loaded on success — on failure leave validation disabled so
        // we degrade to the prior behaviour instead of flagging every project.
        setProjectsLoaded(true);
      })
      .catch((err) => {
        logger.error('Failed to load projects for name resolution', err);
      });
  });

  const loadPolicies = useEffectEvent(() => {
    if (!isSuperAdmin) return;
    fetchAllPages(async (offset) => {
      const result = await fetchQuery<BulkCreateUserFromCSVModalPoliciesQuery>(
        relayEnvironment,
        policiesQuery,
        { limit: PAGE_LIMIT, offset },
        { fetchPolicy: 'store-or-network' },
      ).toPromise();
      return result?.adminResourcePolicies ?? null;
    })
      .then((policies) => {
        setPolicyList(
          policies.map((policy) => ({
            id: policy.entityId,
            name: policy.name,
          })),
        );
        setPoliciesLoaded(true);
      })
      .catch((err) => {
        logger.error(
          'Failed to load resource policies for name resolution',
          err,
        );
      });
  });

  useEffect(() => {
    loadProjects();
    loadPolicies();
  }, []);

  // TODO(needs-backend): the localized field names came from
  // `GET /export/reports/users`, which the v2 manager does not have.
  const columnAliases = mergeColumnAliases({});

  const idToName = _.fromPairs(projectList.map((g) => [g.id, g.name]));
  const nameToId = _.fromPairs(projectList.map((g) => [g.name, g.id]));
  const policyIdToName = _.fromPairs(policyList.map((p) => [p.id, p.name]));
  const policyNameToId = _.fromPairs(policyList.map((p) => [p.name, p.id]));

  const emailCount = _.countBy(rawRows, (r) => r.email.trim().toLowerCase());

  const validatedRows: ValidatedRow[] = rawRows.map((raw, index) => {
    const fromDefaults: Record<string, true> = {};

    // Only the string-valued global defaults are applied this way.
    const applyDefault = (
      rawVal: string,
      key: 'resourcePolicy' | 'description',
    ): string => {
      if (rawVal.trim()) return rawVal.trim();
      const def =
        key === 'resourcePolicy'
          ? (policyIdToName[globalDefaults.resourcePolicyId] ?? '')
          : globalDefaults.description;
      if (def) {
        fromDefaults[key] = true;
        return def;
      }
      return '';
    };

    const email = raw.email.trim();
    const username = raw.username.trim();
    const rawPassword = raw.password.trim();
    const password = rawPassword || globalDefaults.defaultPassword.trim();
    const fullName = raw.full_name.trim();
    const role = (raw.role.trim() || 'user').toLowerCase();
    const status = (raw.status.trim() || 'active').toLowerCase();
    const resourcePolicy = applyDefault(raw.resource_policy, 'resourcePolicy');
    const description = applyDefault(raw.description, 'description');
    // need_password_change: per-row CSV value when the column is present,
    // otherwise the global default. Mark as a default-sourced value so the
    // preview can render it muted.
    const needPasswordChange = presentColumns.has('need_password_change')
      ? parseBoolean(raw.need_password_change)
      : globalDefaults.needPasswordChange;
    if (!presentColumns.has('need_password_change')) {
      fromDefaults.needPasswordChange = true;
    }
    // Project: per-row name from CSV; empty rows fall back to global defaults at submit time.
    const projectName = raw.project.trim();
    if (!projectName && globalDefaults.projectIds.length > 0) {
      fromDefaults.project = true;
    }

    const fieldErrors: Record<string, string> = {};
    const fieldWarnings: Record<string, string> = {};

    if (!email) {
      fieldErrors.email = t('credential.validation.CSVEmailRequired');
    } else if (!EMAIL_PATTERN.test(email)) {
      fieldErrors.email = t('credential.WrongEmail');
    } else if (emailCount[email.toLowerCase()] > 1) {
      fieldErrors.email = t('credential.validation.CSVDuplicateEmail');
    }

    if (!username) {
      fieldErrors.username = t('credential.validation.CSVUserNameRequired');
    } else if (username.length > 64) {
      fieldErrors.username = t('credential.validation.CSVUserNameTooLong');
    }

    if (!password) {
      fieldErrors.password = t('credential.validation.CSVPasswordRequired');
    } else if (!passwordPattern.test(password)) {
      fieldErrors.password = t('webui.menu.InvalidPasswordMessage');
    }

    if (role === 'admin') {
      // The server refuses ADMIN; a domain admin is a domain_admin role.
      fieldErrors.role = t('credential.validation.CSVRoleAdminRemoved');
    } else if (!(role in roleToV2)) {
      fieldErrors.role = t('credential.validation.CSVInvalidRole', { role });
    }
    if (!(status in statusToFields)) {
      fieldErrors.status = t('credential.validation.CSVInvalidStatus', {
        status,
      });
    }

    // A domain admin cannot pick a policy; the server default applies.
    if (!isSuperAdmin && raw.resource_policy.trim()) {
      fieldWarnings.resourcePolicy = t(
        'credential.validation.CSVResourcePolicyIgnored',
      );
    }

    // A policy named in the CSV must exist.
    if (
      raw.resource_policy.trim() &&
      policiesLoaded &&
      !policyNameToId[resourcePolicy]
    ) {
      fieldErrors.resourcePolicy = t(
        'credential.validation.CSVUnknownResourcePolicy',
        { policy: resourcePolicy },
      );
    }

    // Project: a per-row project name must resolve to a real project of the
    // current domain, otherwise the user would be created with no project
    // membership unnoticed. Skip while projects are still loading.
    if (projectName) {
      if (projectsLoaded && !nameToId[projectName]) {
        fieldErrors.project = t('credential.validation.CSVUnknownProject', {
          project: projectName,
        });
      }
    }

    return {
      key: index,
      lineNumber: index + 1,
      email,
      username,
      password,
      fullName,
      role,
      status,
      resourcePolicy,
      description,
      needPasswordChange,
      projectName,
      fromDefaults,
      fieldErrors,
      fieldWarnings,
      isValid: Object.keys(fieldErrors).length === 0,
    };
  });

  const stats = {
    total: validatedRows.length,
    valid: validatedRows.filter((r) => r.isValid).length,
    withErrors: validatedRows.filter((r) => !r.isValid).length,
  };

  // Categorised error summary
  const missingRequired = validatedRows.filter(
    (r) => !r.email || !r.username || !r.password,
  ).length;
  // Categorise off the same conditions the validator uses above (email/role/
  // status/project checks), not by string-matching the localised error
  // message — that breaks in every non-English locale.
  const invalidEmail = validatedRows.filter(
    (r) => r.email && !EMAIL_PATTERN.test(r.email),
  ).length;
  const duplicateEmail = validatedRows.filter(
    (r) =>
      r.email &&
      EMAIL_PATTERN.test(r.email) &&
      emailCount[r.email.toLowerCase()] > 1,
  ).length;
  const invalidPassword = validatedRows.filter(
    (r) => r.password && r.fieldErrors.password,
  ).length;
  const invalidValue = validatedRows.filter(
    (r) =>
      r.fieldErrors.role ||
      r.fieldErrors.status ||
      r.fieldErrors.project ||
      r.fieldErrors.resourcePolicy,
  ).length;

  const errorCategories = [
    {
      key: 'missingRequired',
      label: t('credential.ErrorMissingRequired'),
      count: missingRequired,
    },
    {
      key: 'invalidEmail',
      label: t('credential.ErrorInvalidEmail'),
      count: invalidEmail,
    },
    {
      key: 'duplicateEmail',
      label: t('credential.ErrorDuplicateEmail'),
      count: duplicateEmail,
    },
    {
      key: 'invalidPassword',
      label: t('credential.ErrorInvalidPassword'),
      count: invalidPassword,
    },
    {
      key: 'invalidValue',
      label: t('credential.ErrorInvalidValue'),
      count: invalidValue,
    },
  ].filter((c) => c.count > 0);

  const displayRows = onlyErrors
    ? validatedRows.filter((r) => !r.isValid)
    : validatedRows;

  const canSubmit = stats.total > 0 && stats.withErrors === 0;
  const hasFile = fileName !== null;

  // ── Handlers ──────────────────────────────────────────────────────────────

  // Clears everything scoped to the loaded file. Shared by `afterClose` and
  // the Remove File button, so it deliberately leaves `hasCreatedAny` alone —
  // dropping the file does not un-create the users an earlier submit already
  // created, and the close paths still have to report them.
  const resetState = () => {
    setFileName(null);
    setRawRows([]);
    setPresentColumns(new Set());
    setOnlyErrors(false);
    setFailedUsers([]);
    setCreatedCount(0);
  };

  const loadCSVText = (name: string, text: string) => {
    let records: Record<string, string>[];
    try {
      records = parseCSV(text);
    } catch {
      message.error(t('credential.validation.CSVParseFailed'));
      return;
    }
    if (records.length === 0) {
      message.warning(t('credential.validation.CSVNoRows'));
      return;
    }

    // Map raw headers → canonical names (static + dynamically fetched aliases).
    // Export CSVs can carry many (and localized) column titles; we recognise the
    // subset we support and ignore the rest, so the modal works regardless of
    // how many columns the exported file happens to contain.
    const { headerMap, presentColumns: columnsInFile } = mapUserCSVColumns(
      _.keys(records[0]),
      columnAliases,
    );

    // Only email/username are blocking columns; password is validated per row,
    // so a passwordless CSV still loads (missing passwords become row errors).
    const missingColumns = findMissingRequiredColumns(columnsInFile);
    if (missingColumns.length > 0) {
      message.error(
        t('credential.validation.CSVMissingColumns', {
          columns: missingColumns.join(', '),
        }),
      );
      return;
    }

    setFileName(name);
    setRawRows(extractRawUserRows(records, headerMap));
    setPresentColumns(columnsInFile);
    setOnlyErrors(false);
    setFailedUsers([]);
  };

  const handleFileInput = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    file
      .text()
      .then((text) => loadCSVText(file.name, text))
      .catch(() => {
        message.error(t('credential.validation.CSVParseFailed'));
      });
  };

  const handleDownloadTemplate = () => {
    downloadBlob(
      new Blob([TEMPLATE_CSV], { type: 'text/csv' }),
      'bulk-create-users-template.csv',
    );
  };

  const handleSubmit = async () => {
    const validRows = validatedRows.filter((r) => r.isValid);

    const users: CreateUserInput[] = validRows.map((r) => {
      // The UI works with project names; convert to ids only here, at the
      // mutation boundary. Per-row CSV name takes priority over global defaults.
      let projectIds: string[] | null = null;
      if (r.projectName) {
        const resolvedId = nameToId[r.projectName];
        projectIds = resolvedId ? [resolvedId] : null;
      } else if (globalDefaults.projectIds.length > 0) {
        projectIds = globalDefaults.projectIds;
      }

      const user: CreateUserInput = {
        email: r.email,
        username: r.username,
        password: r.password,
        domainId: currentDomainId,
        needPasswordChange: r.needPasswordChange,
        ...statusToFields[r.status],
        role: roleToV2[r.role] || 'USER',
        // Nullable optional fields — null when neither the CSV nor a global
        // default supplies a value (the column may be absent entirely).
        fullName: r.fullName || null,
        description: r.description || null,
        projectIds,
      };

      // Left out, the server applies the default policy for users.
      const resourcePolicyId = policyNameToId[r.resourcePolicy];
      if (resourcePolicyId) {
        user.resourcePolicyId = resourcePolicyId;
      }

      return user;
    });

    await new Promise<void>((resolve) => {
      commitBulkCreateUsers({
        variables: { input: { items: users } },
        onCompleted: (res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('error.UnknownError'));
            logger.error(errors);
            resolve();
            return;
          }
          const { successes, failed } = res.partialBulkCreateUser;
          const succeededCount = successes.length;
          setCreatedCount(succeededCount);
          if (succeededCount > 0) {
            setHasCreatedAny(true);
          }
          if (failed.length > 0) {
            // Immediate failure notice as a toast on top of the detail modal
            // (matches FR-3357's AssignRoleModal) — the modal carries the
            // per-user table, the message the at-a-glance cue.
            message.error(
              t('credential.BulkCreateUserPartialFailure', {
                successCount: succeededCount,
                failCount: failed.length,
              }),
            );
            // The per-user reasons only reach the admin through the error
            // modal, so nothing closes here — it renders on top of the
            // preview, leaving the loaded CSV in place for a retry.
            setFailedUsers(toFailedUserCreations(failed, users));
          } else {
            message.success(
              t('credential.BulkCreateUserSuccess', { count: succeededCount }),
            );
            onRequestClose(true);
          }
          resolve();
        },
        onError: (err) => {
          message.error(t('dialog.ErrorOccurred'));
          logger.error(err);
          resolve();
        },
      });
    });
  };

  // ── Cell renderer helpers ─────────────────────────────────────────────────
  //
  // Ticket 21 left the CSV preview grid (12 conditional columns, a shared
  // error/mask cell renderer, per-field `onCell` background styling) and the
  // failed-rows grid as a raw antd `Table` island, because no Astryx-backed
  // table existed in that ticket's scope. Ticket 30-D closed that frontier:
  // both grids now render through `BAITable`, which accepts this exact
  // antd-shaped column model (`render` / `onCell` / `width` / `dataIndex`)
  // unchanged. The cell renderers' last two antd primitives closed in
  // final-A: `Typography.Text` -> `BAIText` (a rename — BAIText's public prop
  // surface is antd-shaped) and `Tooltip` -> Astryx `Tooltip`.

  const cellStyle = (record: ValidatedRow, field: string) => ({
    style: record.fieldErrors[field]
      ? {
          background: token('--color-error-bg'),
          padding: `0 ${token('--spacing-2')}`,
        }
      : { padding: `0 ${token('--spacing-2')}` },
  });

  const requiredLabel = (label: string) => (
    <span>
      {label}
      <span style={{ color: token('--color-error'), marginLeft: 2 }}>*</span>
    </span>
  );

  const errorCell = (
    val: string,
    errorMsg: string | undefined,
    mask?: boolean,
  ) => {
    if (errorMsg) {
      // PILOT-DECISION: the red tooltip surface is DROPPED. antd took `color`
      // + `styles.container`; Astryx `Tooltip` owns its surface and exposes no
      // colour knob (the inverted media surface is the whole point of its
      // design). Nothing is lost semantically — the cell already carries the
      // error in two other channels: the `colorError` `CircleAlert` icon and
      // the `type="danger"` text.
      return (
        <Tooltip content={errorMsg}>
          <BAIFlex gap="xs" align="center" style={{ cursor: 'default' }}>
            <CircleAlert
              role="img"
              aria-label={errorMsg}
              style={{ color: token('--color-error'), flexShrink: 0 }}
              size="1em"
            />
            {mask && val ? (
              // Never surface a raw password, even when it fails validation —
              // the error icon + tooltip already convey the problem.
              <BAIText type="danger" style={{ letterSpacing: '0.15em' }}>
                {'· · · · · · · ·'}
              </BAIText>
            ) : val ? (
              <BAIText type="danger" ellipsis={{ tooltip: false }}>
                {val}
              </BAIText>
            ) : (
              <BAIText type="secondary" italic>
                {t('dialog.warning.Required')}
              </BAIText>
            )}
          </BAIFlex>
        </Tooltip>
      );
    }
    if (mask && val) {
      return (
        <BAIText type="secondary" style={{ letterSpacing: '0.15em' }}>
          {'· · · · · · · ·'}
        </BAIText>
      );
    }
    return <BAIText>{val || '—'}</BAIText>;
  };

  // ── Table columns ─────────────────────────────────────────────────────────

  // Show a column for fields the uploaded CSV contains, plus any field that a
  // global default puts into effect — so the admin can always verify the value
  // that will be applied to every row at submit time. The distinction is
  // whether a default value is *always* applied:
  //   - need_password_change always sends a value (true or false), so its
  //     column is always shown.
  //   - resource policy always carries a value (the server-side "default"
  //     policy), so it is shown whenever a value is selected — including the
  //     plain "default" policy.
  //   - description and project become null when empty, so their columns
  //     appear only when the admin actually configures a default.
  const showFullName = presentColumns.has('full_name');
  const showRole = presentColumns.has('role');
  const showStatus = presentColumns.has('status');
  // A need_password_change value is always applied to every row (true or
  // false), so this column is always relevant.
  const showNeedPasswordChange = true;
  // A resource policy value is always applied — the admin may explicitly
  // select "default" (which delegates to the server default), and that is
  // still a configured global default worth showing.
  const showResourcePolicy =
    presentColumns.has('resource_policy') || !!globalDefaults.resourcePolicyId;
  const showDescription =
    presentColumns.has('description') || !!globalDefaults.description.trim();
  const showProject =
    presentColumns.has('project') || globalDefaults.projectIds.length > 0;

  const tableColumns = _.compact([
    {
      key: 'validity',
      width: 36,
      render: (_: unknown, record: ValidatedRow) =>
        record.isValid ? (
          <CircleCheck style={{ color: token('--color-success') }} size="1em" />
        ) : (
          <CircleX style={{ color: token('--color-error') }} size="1em" />
        ),
    },
    {
      title: '#',
      dataIndex: 'lineNumber',
      key: 'lineNumber',
      width: 44,
      render: (v: number) => <BAIText type="secondary">{v}</BAIText>,
    },
    {
      title: requiredLabel(t('general.E-Mail')),
      dataIndex: 'email',
      key: 'email',
      width: 200,
      onCell: (record: ValidatedRow) => cellStyle(record, 'email'),
      render: (val: string, record: ValidatedRow) =>
        errorCell(val, record.fieldErrors.email),
    },
    {
      title: requiredLabel(t('credential.UserName')),
      dataIndex: 'username',
      key: 'username',
      width: 130,
      onCell: (record: ValidatedRow) => cellStyle(record, 'username'),
      render: (val: string, record: ValidatedRow) =>
        errorCell(val, record.fieldErrors.username),
    },
    {
      title: requiredLabel(t('general.Password')),
      dataIndex: 'password',
      key: 'password',
      width: 130,
      onCell: (record: ValidatedRow) => cellStyle(record, 'password'),
      render: (val: string, record: ValidatedRow) =>
        errorCell(val, record.fieldErrors.password, true),
    },
    showFullName && {
      title: t('credential.FullName'),
      dataIndex: 'fullName',
      key: 'fullName',
      width: 140,
      render: (val: string) => <BAIText>{val || '—'}</BAIText>,
    },
    showRole && {
      title: t('credential.Role'),
      dataIndex: 'role',
      key: 'role',
      width: 90,
      onCell: (record: ValidatedRow) => cellStyle(record, 'role'),
      render: (val: string, record: ValidatedRow) =>
        errorCell(val || 'user', record.fieldErrors.role),
    },
    showStatus && {
      title: t('credential.Status'),
      dataIndex: 'status',
      key: 'status',
      width: 90,
      onCell: (record: ValidatedRow) => cellStyle(record, 'status'),
      render: (val: string, record: ValidatedRow) =>
        errorCell(val || 'active', record.fieldErrors.status),
    },
    showNeedPasswordChange && {
      title: t('credential.DescRequirePasswordChange'),
      dataIndex: 'needPasswordChange',
      key: 'needPasswordChange',
      width: 110,
      render: (val: boolean, record: ValidatedRow) => (
        <BAIText
          type={
            record.fromDefaults.needPasswordChange ? 'secondary' : undefined
          }
        >
          {val ? t('button.Yes') : t('button.No')}
        </BAIText>
      ),
    },
    showResourcePolicy && {
      title: t('credential.UserResourcePolicy'),
      dataIndex: 'resourcePolicy',
      key: 'resourcePolicy',
      width: 140,
      onCell: (record: ValidatedRow) => cellStyle(record, 'resourcePolicy'),
      render: (val: string, record: ValidatedRow) => (
        <Tooltip content={record.fieldWarnings.resourcePolicy}>
          <BAIFlex gap="xs" align="center">
            {record.fieldWarnings.resourcePolicy && (
              <CircleAlert
                role="img"
                aria-label={record.fieldWarnings.resourcePolicy}
                style={{ color: token('--color-warning'), flexShrink: 0 }}
                size="1em"
              />
            )}
            <BAIText
              type={
                record.fromDefaults.resourcePolicy ? 'secondary' : undefined
              }
              delete={!!record.fieldWarnings.resourcePolicy}
            >
              {val || '—'}
            </BAIText>
          </BAIFlex>
        </Tooltip>
      ),
    },
    showDescription && {
      title: t('credential.Description'),
      dataIndex: 'description',
      key: 'description',
      width: 180,
      onCell: (record: ValidatedRow) => cellStyle(record, 'description'),
      render: (val: string, record: ValidatedRow) => (
        <BAIText
          type={record.fromDefaults.description ? 'secondary' : undefined}
          ellipsis={{ tooltip: true }}
        >
          {val || '—'}
        </BAIText>
      ),
    },
    showProject && {
      title: t('session.launcher.Project'),
      key: 'project',
      width: 180,
      onCell: (record: ValidatedRow) => cellStyle(record, 'project'),
      render: (_val: unknown, record: ValidatedRow) => {
        // An unresolved/unverifiable project name is a validation error — show
        // it inline (icon + tooltip) like the other validated cells.
        if (record.fieldErrors.project) {
          return errorCell(record.projectName, record.fieldErrors.project);
        }
        // Per-row project name from CSV takes priority.
        if (record.projectName) {
          return <BAIText>{record.projectName}</BAIText>;
        }
        // Fall back to global defaults (show resolved names).
        if (globalDefaults.projectIds.length === 0) {
          return <BAIText type="secondary">{'—'}</BAIText>;
        }
        const names = globalDefaults.projectIds.map((id) => idToName[id] ?? id);
        const display = names.join(', ');
        return (
          <BAIText type="secondary" ellipsis={{ tooltip: true }}>
            {display}
          </BAIText>
        );
      },
    },
  ]);

  // ── Main modal ────────────────────────────────────────────────────────────

  // The keypair and failure screens are independent sibling modals layered
  // over this one (never an early-return swap of the whole return) — this
  // modal, and everything the admin already typed/uploaded into it, stays
  // mounted the entire time. Swapping the whole return previously caused the
  // form to visibly re-mount (a fresh "opening" transition) once the overlay
  // was dismissed, and skipped this modal's own `afterClose` on a same-render
  // double state flip (FR-3419).

  return (
    <BAIModal
      centered
      title={
        <BAIFlex align="center" gap="xxs">
          {t('credential.BulkCreateUserFromCSV')}
          <BAIQuestionIconWithTooltip
            title={t('credential.BulkCreateUserFromCSVSubtitle')}
          />
        </BAIFlex>
      }
      width="90%"
      style={{ maxWidth: 1600 }}
      styles={{
        container: {
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
        },
        body: {
          padding: 0,
          display: 'flex',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        },
      }}
      okText={t('credential.CreateNUsers', { count: stats.valid })}
      okButtonProps={{ icon: <Plus size="1em" />, disabled: !canSubmit }}
      confirmLoading={isInFlight}
      onOk={handleSubmit}
      // A partial failure leaves this form open, so closing it still has to
      // report the users that *were* created — otherwise the list behind it
      // never refetches. Uses the session-wide `hasCreatedAny` rather than the
      // per-attempt, file-scoped `createdCount`, so neither a retry that
      // creates nothing nor a Remove File can erase an earlier success.
      onCancel={() => onRequestClose(hasCreatedAny)}
      afterClose={() => {
        resetState();
        afterClose?.();
      }}
      {...baiModalProps}
    >
      {/* Left panel — Source file + Global defaults */}
      <BAIFlex
        direction="column"
        align="stretch"
        gap="lg"
        style={{
          width: 340,
          flexShrink: 0,
          borderRight: `1px solid ${token('--color-border')}`,
          overflowY: 'auto',
          // The modal body is already inset on all four sides by Astryx
          // `LayoutContent`; only the gutter before the divider is ours.
          paddingRight: token('--spacing-5'),
        }}
      >
        {/* ── Source file section ── */}
        <BAIFlex direction="column" align="stretch" gap="sm">
          <BAIFlex align="center" gap="xs">
            <Heading level={5}>{t('credential.SourceFile')}</Heading>
            <BAIQuestionIconWithTooltip
              title={t('credential.SourceFileHint')}
            />
          </BAIFlex>

          {/* Hidden input backing the "Replace File" button (clicked via ref). */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              handleFileInput(e.target.files);
              // Reset so re-selecting the same file fires onChange again.
              e.target.value = '';
            }}
          />

          {/* File chip (loaded) or dragger (empty) */}
          {hasFile ? (
            <BAIFlex
              direction="column"
              align="stretch"
              gap="xs"
              style={{
                border: `1px solid ${token('--color-border')}`,
                borderRadius: token('--radius-inner'),
                background: token('--color-fill-quaternary'),
                padding: `${token('--spacing-3')} ${token('--spacing-5')}`,
              }}
            >
              {/* Row 1: icon + filename + row count */}
              <BAIFlex gap="sm" align="center">
                <BAIFlex
                  justify="center"
                  align="center"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: token('--radius-inner'),
                    background: token('--color-primary-bg'),
                    color: token('--color-accent'),
                    fontSize: token('--font-size-lg'),
                    flexShrink: 0,
                  }}
                >
                  <FileText size="1em" />
                </BAIFlex>
                <BAIFlex
                  direction="column"
                  align="start"
                  style={{ minWidth: 0, flex: 1 }}
                >
                  <BAIText
                    strong
                    ellipsis={{ tooltip: true }}
                    style={{ maxWidth: '100%' }}
                  >
                    {fileName}
                  </BAIText>
                </BAIFlex>
              </BAIFlex>
              {/* Row 2: Replace / Remove buttons */}
              <BAIFlex gap="xs">
                <BAIButton
                  size="small"
                  icon={<RotateCw size="1em" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t('credential.ReplaceFile')}
                </BAIButton>
                <BAIButton
                  size="small"
                  danger
                  icon={<Trash size="1em" />}
                  onClick={resetState}
                >
                  {t('credential.RemoveFile')}
                </BAIButton>
              </BAIFlex>
            </BAIFlex>
          ) : (
            // antd `Upload.Dragger` was used purely as a file *picker*
            // (`beforeUpload` returns false, `showUploadList={false}`) →
            // `FileInput mode="dropzone"` per MAPPING.md §3.12. ui-common's
            // FileInput renders no label/description, so the two lines sit
            // above it as text and `aria-label` names the drop area.
            <VStack gap={1} align="stretch">
              <Text type="label">{t('credential.UploadCSVFile')}</Text>
              <Text color="secondary">{t('credential.CSVOneRowPerUser')}</Text>
              <BAIFileInput
                aria-label={t('credential.UploadCSVFile')}
                mode="dropzone"
                accept=".csv,text/csv"
                value={null}
                onChange={(file) => {
                  const selected = Array.isArray(file) ? file[0] : file;
                  if (!selected) return;
                  selected
                    .text()
                    .then((text) => loadCSVText(selected.name, text))
                    .catch(() => {
                      message.error(t('credential.validation.CSVParseFailed'));
                    });
                }}
              />
            </VStack>
          )}

          {/* Action buttons */}
          <BAIFlex gap="xs" wrap="wrap">
            <BAIButton
              size="small"
              icon={<Download size="1em" />}
              onClick={handleDownloadTemplate}
            >
              {t('credential.DownloadCSVTemplate')}
            </BAIButton>
          </BAIFlex>
        </BAIFlex>

        {/* ── Global defaults section ── */}
        <BAIFlex direction="column" align="stretch" gap="sm">
          <BAIFlex align="center" gap="xs">
            <Heading level={5}>{t('credential.GlobalDefaults')}</Heading>
            <BAIQuestionIconWithTooltip
              title={t('credential.GlobalDefaultsHint')}
            />
          </BAIFlex>

          <Form layout="vertical" requiredMark={false} component={false}>
            <BAIFormItem
              label={t('session.launcher.Project')}
              style={{ marginBottom: token('--spacing-3') }}
            >
              <Suspense fallback={<BAISkeleton />}>
                <BAIAdminProjectSelect
                  scopeDomainId={isSuperAdmin ? undefined : currentDomainId}
                  multiple
                  label={t('session.launcher.Project')}
                  isLabelHidden
                  filter={{
                    domainId: { equals: currentDomainId },
                    type: { equals: 'GENERAL' },
                  }}
                  value={globalDefaults.projectIds}
                  onChange={(v) =>
                    setGlobalDefaults((prev) => ({
                      ...prev,
                      projectIds: Array.isArray(v) ? v : [],
                    }))
                  }
                  placeholder={t('credential.NoDefaultPlaceholder')}
                />
              </Suspense>
            </BAIFormItem>

            {isSuperAdmin && (
              <BAIFormItem
                label={t('credential.UserResourcePolicy')}
                style={{ marginBottom: token('--spacing-3') }}
              >
                <Suspense fallback={<BAISkeleton />}>
                  <UserResourcePolicySelect
                    value={globalDefaults.resourcePolicyId}
                    onChange={(v) =>
                      setGlobalDefaults((prev) => ({
                        ...prev,
                        // Defensive: keep it empty rather than storing the
                        // string "undefined" if no value comes through.
                        resourcePolicyId: v ? String(v) : '',
                      }))
                    }
                    placeholder={t('credential.NoDefaultPlaceholder')}
                    style={{ width: '100%' }}
                  />
                </Suspense>
              </BAIFormItem>
            )}

            <BAIFormItem
              label={t('general.Password')}
              style={{ marginBottom: token('--spacing-3') }}
            >
              <BAITextInput
                aria-label={t('general.Password')}
                type="password"
                autoComplete="new-password"
                value={globalDefaults.defaultPassword}
                onChange={(next) =>
                  setGlobalDefaults((prev) => ({
                    ...prev,
                    defaultPassword: next,
                  }))
                }
                placeholder={t('credential.NoDefaultPlaceholder')}
              />
            </BAIFormItem>

            <BAIFormItem
              label={t('credential.DescRequirePasswordChange')}
              tooltip={t('credential.TooltipForRequirePasswordChange')}
              style={{ marginBottom: token('--spacing-3') }}
            >
              <BAICheckboxInput
                value={globalDefaults.needPasswordChange}
                onChange={(next) =>
                  setGlobalDefaults((prev) => ({
                    ...prev,
                    needPasswordChange: next,
                  }))
                }
              >
                {t('general.Enable')}
              </BAICheckboxInput>
            </BAIFormItem>

            <BAIFormItem
              label={t('credential.Description')}
              style={{ marginBottom: 0 }}
            >
              <BAITextArea
                aria-label={t('credential.Description')}
                value={globalDefaults.description}
                onChange={(next) =>
                  setGlobalDefaults((prev) => ({
                    ...prev,
                    description: next,
                  }))
                }
                placeholder={t('credential.NoDefaultPlaceholder')}
                rows={2}
              />
            </BAIFormItem>
          </Form>
        </BAIFlex>
      </BAIFlex>

      {/* Right panel — Preview & validation */}
      <BAIFlex
        direction="column"
        align="stretch"
        gap="md"
        style={{
          flex: 1,
          minWidth: 0,
          overflowY: 'auto',
          paddingLeft: token('--spacing-5'),
        }}
      >
        <BAIFlex align="center" gap="xs">
          <Heading level={5}>{t('credential.PreviewAndValidation')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('credential.ReviewBeforeCreating')}
          />
        </BAIFlex>

        {hasFile ? (
          <>
            {/* Stats bar */}
            <BAIFlex align="center" justify="between" gap="md" wrap="wrap">
              <BAIRowWrapWithDividers
                rowGap={token('--spacing-6')}
                columnGap={token('--spacing-6')}
                dividerColor={token('--color-border-emphasized')}
                dividerInset={cssLengthToPx(token('--spacing-2'))}
                dividerWidth={parseFloat(token('--border-width'))}
              >
                <BAIPanelItem
                  title={t('credential.RowsParsed')}
                  value={stats.total}
                  color={token('--color-text-primary')}
                  style={{ minWidth: 60 }}
                />
                <BAIPanelItem
                  title={t('credential.ReadyToCreate')}
                  value={stats.valid}
                  color={token('--color-success')}
                  style={{ minWidth: 60 }}
                />
                <BAIPanelItem
                  title={t('credential.WithErrors')}
                  value={stats.withErrors}
                  color={token('--color-error')}
                  style={{ minWidth: 60 }}
                />
              </BAIRowWrapWithDividers>
              <BAIFlex gap="xs" align="center">
                <BAISwitch
                  size="sm"
                  aria-label={t('credential.OnlyShowErrors')}
                  value={onlyErrors}
                  onChange={setOnlyErrors}
                  disabled={stats.withErrors === 0}
                />
                <Text size="sm">{t('credential.OnlyShowErrors')}</Text>
              </BAIFlex>
            </BAIFlex>

            {/* Error summary */}
            {stats.withErrors > 0 ? (
              <BAIFlex
                direction="column"
                align="stretch"
                gap="xs"
                style={{
                  border: `1px solid ${token('--color-error-border')}`,
                  borderRadius: token('--radius-inner'),
                  background: token('--color-error-bg'),
                  padding: `${token('--spacing-3')} ${token('--spacing-5')}`,
                }}
              >
                <BAIFlex gap="xs" align="center">
                  <CircleX
                    style={{ color: token('--color-error') }}
                    size="1em"
                  />
                  <Text
                    weight="semibold"
                    style={{ color: token('--color-error') }}
                  >
                    {t('credential.NOfMRowsError', {
                      errorCount: stats.withErrors,
                      total: stats.total,
                    })}
                  </Text>
                </BAIFlex>
                <BAIFlex gap="xs" align="center" wrap="wrap">
                  <Text color="secondary" size="sm" style={{ flexShrink: 0 }}>
                    {t('credential.IssuesFound')}
                  </Text>
                  {errorCategories.map((cat) => (
                    <Token
                      key={cat.key}
                      color={tokenColorForTagColor('error')}
                      label={`${cat.label} · ${cat.count}`}
                    />
                  ))}
                </BAIFlex>
              </BAIFlex>
            ) : (
              <BAIAlert
                type="success"
                showIcon
                description={t('credential.AllRowsValid', {
                  count: stats.total,
                })}
              />
            )}

            {/* Preview table */}
            {/* PILOT-DECISION (ticket 30-D): the `rowClassName` that tagged
                invalid rows with `bulk-csv-error-row` is dropped — no rule
                for that class exists anywhere in the repo, and the invalid
                state is already carried by the validity icon column plus the
                per-cell error background that `onCell` paints. */}
            <BAITable<ValidatedRow>
              scroll={{ x: 'max-content' }}
              size="small"
              rowKey="key"
              dataSource={displayRows}
              columns={tableColumns}
              pagination={false}
            />
          </>
        ) : (
          // The former `description` string becomes the required `title`;
          // the simple placeholder illustration is dropped (EmptyState has
          // no built-in "simple" image, only an optional custom `icon`).
          <EmptyState
            title={t('credential.NoFileLoaded')}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
        )}
      </BAIFlex>
      {/* The failure report, over the still-open, still-loaded form (FR-3419). */}
      <BulkCreateUserErrorModal
        open={!_.isEmpty(failedUsers)}
        failedUsers={failedUsers}
        createdCount={createdCount}
        onRequestClose={() => setFailedUsers([])}
      />
    </BAIModal>
  );
};

export default BulkCreateUserFromCSVModal;
