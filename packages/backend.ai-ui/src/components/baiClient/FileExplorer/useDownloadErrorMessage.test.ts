import { DownloadPopupBlockedError } from '../../../helper';
import { useDownloadErrorMessage } from './hooks';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// No react-i18next mock on purpose: BUI's own i18n instance is initialised
// synchronously with the bundled locales, so the hook resolves the real
// English copy here and a missing key would surface as the raw key string.
const renderMessageHook = () => renderHook(() => useDownloadErrorMessage());

describe('useDownloadErrorMessage', () => {
  it('tells the user to allow pop-ups when the download window was blocked', () => {
    const { result } = renderMessageHook();

    expect(result.current(new DownloadPopupBlockedError())).toBe(
      'The browser blocked the download window. Allow pop-ups for this site and try again.',
    );
  });

  it('names the Storage Proxy that cannot be reached', () => {
    const { result } = renderMessageHook();

    expect(
      result.current({
        type: 'storage-proxy-unreachable',
        origin: 'https://proxy.example.com:6021',
        message: 'Cannot connect',
      }),
    ).toBe(
      'Could not connect to the storage proxy at https://proxy.example.com:6021.',
    );
  });

  it('gives the reason of the server or the manager', () => {
    const { result } = renderMessageHook();

    expect(
      result.current({
        message: 'permission_denied',
        error_code: 'storage-proxy-token_read_forbidden',
      }),
    ).toBe('permission_denied (storage-proxy-token_read_forbidden)');
    expect(
      result.current({
        message: 'server responded failure: 400 - undefined',
        response: { errors: [{ message: 'No download permission' }] },
      }),
    ).toBe('No download permission');
  });
});
