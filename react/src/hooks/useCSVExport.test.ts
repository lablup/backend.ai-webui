import { useCSVExport } from './useCSVExport';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('useCSVExport', () => {
  it('supports no field, so the export stays hidden', () => {
    const { result } = renderHook(() => useCSVExport('sessions'));
    expect(result.current.supportedFields).toEqual([]);
  });

  it('rejects an export without a request', async () => {
    const { result } = renderHook(() =>
      useCSVExport('sessions', { scope: 'my' }),
    );
    await expect(result.current.exportCSV(['id'])).rejects.toBe(
      'general.FailedToExportCSV',
    );
  });
});
