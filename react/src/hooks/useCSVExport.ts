import { useTranslation } from 'react-i18next';

type SupportedNodeKeys = 'sessions' | 'users' | 'projects' | 'audit-logs';

/** Export route the caller asks for; `my` is only available for `sessions`. */
export type CSVExportScope = 'admin' | 'my';

/**
 * TODO(needs-backend): the v2 Go manager has no CSV export. `/api/v2/export/*`
 * answers 404 (`api/legacy/rest/v2/export.yaml` on `origin/v2` only keeps the
 * Python contract; `internal/` has no export handler). No field is supported,
 * so the export buttons stay hidden, and `exportCSV` rejects without a request.
 * The export branches that read `supportedFields` stay until a v2 export
 * exists: `ComputeSessionListPage`, `AdminComputeSessionList`, `ProjectPage`
 * and `AdminUserManagement` (their `exportSettings`).
 */
export const useCSVExport = (
  _nodeKey: SupportedNodeKeys,
  _options: { scope?: CSVExportScope } = {},
) => {
  'use memo';
  const { t } = useTranslation();

  const supportedFields: Array<string> = [];

  const exportCSV = async (
    _selectedExportKeys: string[],
    _filter?: Record<string, unknown>,
  ) => Promise.reject(t('general.FailedToExportCSV'));

  return {
    supportedFields,
    exportCSV,
  };
};
