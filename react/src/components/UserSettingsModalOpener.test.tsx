/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 The history contract is the modal's main acceptance criterion and it lives in
 the nuqs adapter's hands, so it is pinned here rather than left to a manual
 pass: opening pushes (Back closes), switching category and closing replace.
*/
import {
  forgetNonSettingsLocation,
  isUserSettingsPath,
} from '../helper/userSettingsModal';
import { useUserSettingsModal } from '../hooks/useUserSettingsModal';
import UserSettingsModalOpener from './UserSettingsModalOpener';
import UserSettingsRouteRedirect from './UserSettingsRouteRedirect';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { startTransition } from 'react';
import {
  RouterProvider,
  createBrowserRouter,
  useLocation,
} from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({}),
  };
});

vi.mock('../hooks/useWebUIMenuItems', () => ({
  useWebUIMenuItems: () => ({ defaultMenuPath: '/start' }),
}));

// The modal pulls in Relay, the settings pane chunk and the whole Astryx dialog
// stack; the contract under test is the URL, not the dialog, so it is stubbed
// down to its close button.
vi.mock('./UserSettingsModal', () => ({
  default: ({
    category,
    onCategoryChange,
    onRequestClose,
  }: {
    category: string;
    onCategoryChange: (next: string) => void;
    onRequestClose: () => void;
  }) => (
    <div data-testid="modal">
      <span data-testid="category">{category}</span>
      <button onClick={() => onCategoryChange('logs')}>to logs</button>
      <button onClick={onRequestClose}>close</button>
    </div>
  ),
}));

const LocationProbe = () => {
  const location = useLocation();
  return (
    <div data-testid="location">{`${location.pathname}${location.search}`}</div>
  );
};

const OpenButton = () => {
  const { open } = useUserSettingsModal();
  return <button onClick={() => open('general')}>open settings</button>;
};

// `/usersettings` keeps its route element in the real app; the catch-all below
// stands in for the whole tree, so the shim is gated on the path by hand.
const ShimRoute = () => {
  const location = useLocation();
  return isUserSettingsPath(location.pathname) ? (
    <UserSettingsRouteRedirect />
  ) : null;
};

// A browser router over jsdom's own history, so push / replace / Back behave as
// they do in the app — `createMemoryRouter` keeps a private stack the nuqs
// adapter does not pop from.
const renderApp = () => {
  window.history.replaceState(null, '', '/session?tab=running');
  const router = createBrowserRouter([
    {
      path: '*',
      element: (
        <>
          <LocationProbe />
          <OpenButton />
          <ShimRoute />
          <UserSettingsModalOpener />
        </>
      ),
    },
  ]);
  render(
    <NuqsAdapter defaultOptions={{ shallow: false }}>
      <RouterProvider router={router} useTransitions={false} />
    </NuqsAdapter>,
  );
  return { router };
};

describe('UserSettingsModalOpener history contract', () => {
  beforeEach(() => {
    forgetNonSettingsLocation();
  });

  it('stays closed until the param appears', () => {
    renderApp();
    expect(screen.queryByTestId('modal')).toBeNull();
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/session?tab=running',
    );
  });

  it("opens over the current page, keeping the page's own query string", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByText('open settings'));

    expect(await screen.findByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('category')).toHaveTextContent('general');
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/session?tab=running&settings=general',
    );
  });

  it('closes on Back, because opening pushed', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByText('open settings'));
    await screen.findByTestId('modal');

    window.history.back();

    await vi.waitFor(() => {
      expect(screen.queryByTestId('modal')).toBeNull();
    });
  });

  it('replaces on a category switch, so Back still closes in one press', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByText('open settings'));
    await screen.findByTestId('modal');
    await user.click(screen.getByText('to logs'));

    await vi.waitFor(() => {
      expect(screen.getByTestId('category')).toHaveTextContent('logs');
    });

    window.history.back();

    await vi.waitFor(() => {
      expect(screen.queryByTestId('modal')).toBeNull();
    });
  });

  it('drops the param on close, replacing so no entry is left behind', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByText('open settings'));
    await screen.findByTestId('modal');
    await user.click(screen.getByText('close'));

    await vi.waitFor(() => {
      expect(screen.queryByTestId('modal')).toBeNull();
    });
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/session?tab=running',
    );
  });

  // A palette hit lands on `/usersettings` already carrying `?settings=`. A
  // shim that stops there leaves close falling through to `defaultMenuPath`,
  // which is the reported "closing settings throws me onto Start".
  it('closes back onto the page a palette deep link was opened from', async () => {
    const user = userEvent.setup();
    const { router } = renderApp();

    await router.navigate('/usersettings?settings=logs');

    expect(await screen.findByTestId('modal')).toBeInTheDocument();
    // The modal paints from the param before the redirect onto the background lands.
    await vi.waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent(
        '/session?tab=running&settings=logs',
      );
    });

    await user.click(screen.getByText('close'));

    await vi.waitFor(() => {
      expect(screen.queryByTestId('modal')).toBeNull();
    });
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/session?tab=running',
    );
  });

  // Stands in for a pending `BAIButton` `action` / Astryx `clickAction`: React
  // holds every other transition back until it settles.
  const holdAsyncAction = () => {
    let settle = () => {};
    act(() => {
      startTransition(async () => {
        await new Promise<void>((resolve) => {
          settle = resolve;
        });
      });
    });
    return () => act(async () => settle());
  };

  // nuqs applies a URL change it did not make (a palette hit, the shim's
  // redirect) in a transition: the URL gained `?settings=` and nothing opened.
  it('opens from a router navigation while an async action is still pending', async () => {
    const { router } = renderApp();
    const settleAction = holdAsyncAction();

    await act(() => router.navigate('/usersettings?settings=logs'));

    expect(await screen.findByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('category')).toHaveTextContent('logs');
    await settleAction();
  });

  it('switches category and closes while an async action is still pending', async () => {
    const user = userEvent.setup();
    const { router } = renderApp();
    await act(() => router.navigate('/session?tab=running&settings=general'));
    await screen.findByTestId('modal');
    const settleAction = holdAsyncAction();

    await user.click(screen.getByText('to logs'));
    expect(screen.getByTestId('category')).toHaveTextContent('logs');

    await user.click(screen.getByText('close'));
    expect(screen.queryByTestId('modal')).toBeNull();
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/session?tab=running',
    );
    await settleAction();
  });

  // The session list carries its fetched detail fragment in `state`.
  it('keeps the history state of the page it was opened over', async () => {
    const user = userEvent.setup();
    const { router } = renderApp();
    await act(() =>
      router.navigate('/session?tab=running', { state: { detail: 'kept' } }),
    );
    await user.click(screen.getByText('open settings'));
    await screen.findByTestId('modal');
    await user.click(screen.getByText('to logs'));
    await vi.waitFor(() => {
      expect(screen.getByTestId('category')).toHaveTextContent('logs');
    });
    await user.click(screen.getByText('close'));

    await vi.waitFor(() => {
      expect(screen.queryByTestId('modal')).toBeNull();
    });
    expect(router.state.location.state).toEqual({ detail: 'kept' });
  });
});
