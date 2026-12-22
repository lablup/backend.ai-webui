/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import BulkCreateUserFromCSVModal from './BulkCreateUserFromCSVModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'fs';
import path from 'path';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

// The preview's row validation, run over the shared e2e CSV fixtures. `t` is
// identity-mapped, so labels read as i18n keys.

const mockMessage = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  warning: vi.fn(),
  loading: vi.fn(),
  open: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomainValue: () => 'default',
}));

vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: {
    useApp: () => ({ message: mockMessage, modal: { confirm: vi.fn() } }),
  },
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  // `/export/reports/users` (localized aliases); the static aliases suffice.
  useBAISignedRequestWithPromise: () => () => Promise.resolve({}),
}));

// The global-default selectors run their own queries, outside this test.
vi.mock('../../../components/ProjectSelect', () => ({ default: () => null }));
vi.mock('../../../components/UserResourcePolicySelect', () => ({
  default: () => null,
}));

vi.mock('../../../components/BAIPanelItem', async () => {
  const React = await import('react');
  return {
    default: ({ title, value }: { title: string; value: number }) =>
      React.createElement('output', { 'aria-label': title }, String(value)),
  };
});

const readFixture = (name: string) =>
  readFileSync(
    path.resolve(process.cwd(), '../test-fixtures/csv-samples', name),
    'utf-8',
  );

const renderModal = () => {
  const environment = createMockEnvironment();
  // The fixtures name the project `default`; it must resolve to a group.
  environment.mock.queueOperationResolver(() => ({
    data: { groups: [{ id: 'group-default', name: 'default' }] },
  }));
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BulkCreateUserFromCSVModal open onRequestClose={vi.fn()} />
    </RelayEnvironmentProvider>,
  );
};

const upload = async (
  user: ReturnType<typeof userEvent.setup>,
  fixture: string,
) => {
  const input = screen.getByLabelText('credential.UploadCSVFile', {
    selector: 'input[type="file"]',
  });
  await user.upload(
    input,
    new File([readFixture(fixture)], fixture, { type: 'text/csv' }),
  );
};

const stat = (key: string) =>
  Number(screen.getByRole('status', { name: key }).textContent);

const stats = async () => {
  await screen.findByRole('status', { name: 'credential.RowsParsed' });
  return {
    total: stat('credential.RowsParsed'),
    errors: stat('credential.WithErrors'),
    ready: stat('credential.ReadyToCreate'),
  };
};

// Astryx marks a disabled button with `aria-disabled`, not `disabled`.
const submitButton = () =>
  screen.getByRole('button', { name: 'credential.CreateNUsers' });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('BulkCreateUserFromCSVModal preview validation', () => {
  it.each([
    ['01-valid-all-fields.csv', 5],
    ['02-valid-minimal.csv', 3],
    ['03-valid-column-aliases.csv', 2],
    ['04-valid-all-roles.csv', 4],
    ['05-valid-all-statuses.csv', 4],
    ['13-valid-quoted-fields.csv', 3],
    ['14-valid-need-password-change.csv', 5],
    ['16-export-field-keys.csv', 3],
    ['17-export-extra-unsupported-columns.csv', 2],
    ['20-export-reordered-with-bom.csv', 2],
  ])('accepts every row of %s', async (fixture, rows) => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, fixture);
    expect(await stats()).toEqual({ total: rows, errors: 0, ready: rows });
    expect(submitButton()).not.toHaveAttribute('aria-disabled', 'true');
  });

  it.each([
    ['07-error-invalid-email.csv', 4, 1],
    ['08-error-duplicate-email.csv', 3, 1],
    ['09-error-invalid-password.csv', 4, 1],
    ['10-error-invalid-role-status.csv', 3, 1],
  ])(
    'flags the invalid rows of %s and disables submit',
    async (fixture, errors, ready) => {
      const user = userEvent.setup();
      renderModal();
      await upload(user, fixture);
      const result = await stats();
      expect(result.errors).toBe(errors);
      expect(result.ready).toBe(ready);
      expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
    },
  );

  it('flags rows with missing required values', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '06-error-missing-required.csv');
    const result = await stats();
    expect(result.total).toBe(4);
    expect(result.errors).toBeGreaterThan(0);
    expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('drops unsupported export columns from the preview table', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '17-export-extra-unsupported-columns.csv');
    await stats();
    const table = screen.getByRole('table');
    expect(
      within(table).getByRole('columnheader', { name: 'credential.FullName' }),
    ).toBeInTheDocument();
    expect(
      within(table).queryByRole('columnheader', { name: 'uuid' }),
    ).not.toBeInTheDocument();
  });

  it('shows only the invalid rows when "Only show errors" is on', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '11-mixed-valid-and-errors.csv');
    const { total, errors } = await stats();
    expect(errors).toBeGreaterThan(0);
    expect(errors).toBeLessThan(total);
    const bodyRows = () =>
      within(screen.getByRole('table'))
        .getAllByRole('row')
        .filter((row) => within(row).queryAllByRole('cell').length > 0);
    expect(bodyRows()).toHaveLength(total);
    await user.click(
      screen.getByRole('switch', { name: 'credential.OnlyShowErrors' }),
    );
    await waitFor(() => expect(bodyRows()).toHaveLength(errors));
  });

  it('refuses a CSV without a required column', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '12-error-missing-required-columns.csv');
    await waitFor(() =>
      expect(mockMessage.error).toHaveBeenCalledWith(
        'credential.validation.CSVMissingColumns',
      ),
    );
    expect(
      screen.queryByRole('status', { name: 'credential.RowsParsed' }),
    ).not.toBeInTheDocument();
  });

  it('warns about a CSV with a header and no rows', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '15-error-empty-file.csv');
    await waitFor(() =>
      expect(mockMessage.warning).toHaveBeenCalledWith(
        'credential.validation.CSVNoRows',
      ),
    );
    expect(
      screen.queryByRole('status', { name: 'credential.RowsParsed' }),
    ).not.toBeInTheDocument();
  });

  it('loads a passwordless CSV with per-row password errors and no toast', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '18-export-no-password-column.csv');
    expect(await stats()).toEqual({ total: 2, errors: 2, ready: 0 });
    expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
    for (const toast of Object.values(mockMessage)) {
      expect(toast).not.toHaveBeenCalled();
    }
  });

  it('fills empty passwords from the global default password', async () => {
    const user = userEvent.setup();
    renderModal();
    await upload(user, '18-export-no-password-column.csv');
    expect((await stats()).errors).toBe(2);
    await user.type(
      screen.getByLabelText('general.Password', { selector: 'input' }),
      'Password!23',
    );
    await waitFor(() => expect(stat('credential.WithErrors')).toBe(0));
    expect(stat('credential.ReadyToCreate')).toBe(2);
    expect(submitButton()).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('flags a project name the domain does not have', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: { groups: [{ id: 'group-other', name: 'other' }] },
    }));
    render(
      <RelayEnvironmentProvider environment={environment}>
        <BulkCreateUserFromCSVModal open onRequestClose={vi.fn()} />
      </RelayEnvironmentProvider>,
    );
    await upload(user, '16-export-field-keys.csv');
    await waitFor(() => expect(stat('credential.WithErrors')).toBe(3));
  });
});
