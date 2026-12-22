import {
  createMockVFolderFileClient,
  mockVFolderFile as entry,
} from '../../../tests/mockVFolderFileTree';
import BAIFileExplorer from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const VFOLDER_ID = '22222222-2222-2222-2222-222222222222';

const mockClient = createMockVFolderFileClient({
  [VFOLDER_ID]: {
    '.': [
      entry('zeta', 'DIRECTORY', '2026-07-21T14:02:00'),
      entry('.cache', 'DIRECTORY', '2026-07-21T14:02:00'),
      entry('alpha', 'DIRECTORY', '2026-07-21T14:02:00'),
      entry('notes.txt', 'FILE', '2026-07-21T14:02:00'),
    ],
    zeta: [],
    alpha: [],
  },
});

vi.mock('../../provider/BAIClientProvider/hooks/useConnectedBAIClient', () => ({
  default: () => mockClient,
}));

const renderExplorer = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <BAIFileExplorer
        targetVFolderId={VFOLDER_ID}
        targetVFolderName="my-workspace"
      />
    </QueryClientProvider>,
  );
};

const menuItemNames = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent);

describe('BAIFileExplorer breadcrumb sibling-folder menu', () => {
  it('lists sibling folders by name and filters them by the search field', async () => {
    const user = userEvent.setup();
    renderExplorer();

    const listing = within(await screen.findByRole('table'));
    await user.click(await listing.findByText('zeta'));

    const breadcrumb = screen.getByRole('navigation', { name: 'Path' });
    await user.click(
      await within(breadcrumb).findByRole('button', { name: /zeta/ }),
    );

    await screen.findAllByRole('menuitem');
    expect(menuItemNames()).toEqual(['.cache', 'alpha', 'zeta']);

    await user.type(screen.getByLabelText('Search folders'), 'AL');
    expect(menuItemNames()).toEqual(['alpha']);

    await user.clear(screen.getByLabelText('Search folders'));
    await user.type(screen.getByLabelText('Search folders'), 'nothing');
    expect(menuItemNames()).toEqual(['No matching folders']);
  });

  it('opens the folder picked from the menu', async () => {
    const user = userEvent.setup();
    renderExplorer();

    const listing = within(await screen.findByRole('table'));
    await user.click(await listing.findByText('zeta'));

    const breadcrumb = screen.getByRole('navigation', { name: 'Path' });
    await user.click(
      await within(breadcrumb).findByRole('button', { name: /zeta/ }),
    );
    await user.click(await screen.findByRole('menuitem', { name: 'alpha' }));

    expect(
      await within(breadcrumb).findByRole('button', { name: /alpha/ }),
    ).toBeInTheDocument();
    expect(
      within(breadcrumb).queryByRole('button', { name: /zeta/ }),
    ).not.toBeInTheDocument();
  });
});
