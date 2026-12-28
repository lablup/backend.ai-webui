import BAIEntityLabelSettingModal from './BAIEntityLabelSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const { message } = vi.hoisted(() => ({
  message: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('../../hooks/useBAIi18n', () => ({
  useBAIi18n: () => ({ t: (key: string) => key }),
}));

vi.mock('../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

const KEY = 'comp:BAIEntityLabelSettingModal';

const setup = async () => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIEntityLabelSettingModal
        open
        mode="add"
        entityType="session"
        targets={[{ entityId: 'session-1', name: 'train' }]}
        onRequestClose={onRequestClose}
      />
    </RelayEnvironmentProvider>,
  );
  await user.type(
    screen.getByRole('textbox', { name: `${KEY}.Key 1` }),
    'team',
  );
  await user.type(
    screen.getByRole('textbox', { name: `${KEY}.Value 1` }),
    'ml',
  );
  const save = screen.getByRole('button', { name: `${KEY}.Save` });
  await user.dblClick(save);
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  return { environment, onRequestClose, save };
};

describe('BAIEntityLabelSettingModal save', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps Save pending until the requests settle, then closes', async () => {
    const { environment, onRequestClose, save } = await setup();
    expect(save).toHaveAttribute('aria-busy', 'true');
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: {
          upsertEntityLabel: { label: { id: 'l1', key: 'team', value: 'ml' } },
        },
      }),
    );
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(message.success).toHaveBeenCalledWith(`${KEY}.LabelsSaved`);
  });

  it('lists a refused label instead of closing', async () => {
    const { environment, onRequestClose } = await setup();

    await act(async () =>
      environment.mock.rejectMostRecentOperation(new Error('label refused')),
    );
    expect(await screen.findByText('label refused')).toBeInTheDocument();
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
