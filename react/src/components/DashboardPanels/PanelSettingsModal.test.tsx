/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DashboardResourceGroupsContext } from './DashboardResourceGroups';
import PanelSettingsModal from './PanelSettingsModal';
import type { PanelSettings } from './types';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

// The real select queries the manager; this stub shows what Form.Item hands it.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...actual,
    BAIScopedResourceGroupSelect: ({
      value,
      onChange,
    }: {
      value?: string | null;
      onChange?: (value: string | undefined) => void;
    }) => (
      <>
        <output data-testid="resource-group-value">
          {JSON.stringify(value ?? null)}
        </output>
        <button type="button" onClick={() => onChange?.('g2')}>
          pick g2
        </button>
      </>
    ),
  };
});

const renderModal = (
  settings: PanelSettings | undefined,
  onSubmit: (settings: PanelSettings | undefined) => boolean,
  onRequestClose: () => void = () => {},
) =>
  render(
    <DashboardResourceGroupsContext
      value={{
        ids: ['g0', 'g1', 'g2', 'g3'],
        isComplete: true,
        defaultResourceGroup: 'g0',
        defaultResourceGroupName: 'group-0',
        offeredSlots: null,
        scope: { projectIds: ['p-url'] },
      }}
    >
      <PanelSettingsModal
        open
        title="My Total Resource Usage"
        definition={{ kind: 'preset', settings: ['resourceGroup'] }}
        settings={settings}
        onSubmit={onSubmit}
        onRequestClose={onRequestClose}
      />
    </DashboardResourceGroupsContext>,
  );

describe('PanelSettingsModal', () => {
  it('shows the saved resource group in the select', async () => {
    renderModal({ resourceGroups: ['g1'] }, vi.fn());

    expect(await screen.findByTestId('resource-group-value')).toHaveTextContent(
      '"g1"',
    );
  });

  it('shows the first group of an older multi-group setting', async () => {
    renderModal({ resourceGroups: ['g3', 'g1'] }, vi.fn());

    expect(await screen.findByTestId('resource-group-value')).toHaveTextContent(
      '"g3"',
    );
  });

  it('submits the resource group picked in the select', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderModal({ resourceGroups: ['g1'] }, onSubmit);

    await user.click(await screen.findByRole('button', { name: 'pick g2' }));
    expect(screen.getByTestId('resource-group-value')).toHaveTextContent(
      '"g2"',
    );
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ resourceGroups: ['g2'] }),
    );
  });

  it('stays open when the save is refused', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => false);
    const onRequestClose = vi.fn();
    renderModal({ resourceGroups: ['g1'] }, onSubmit, onRequestClose);

    await user.click(await screen.findByRole('button', { name: 'pick g2' }));
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onRequestClose).not.toHaveBeenCalled();
    expect(screen.getByTestId('resource-group-value')).toHaveTextContent(
      '"g2"',
    );
  });

  it('closes after a save that went through', async () => {
    const user = userEvent.setup();
    const onRequestClose = vi.fn();
    renderModal(
      { resourceGroups: ['g1'] },
      vi.fn(() => true),
      onRequestClose,
    );

    await screen.findByTestId('resource-group-value');
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    await waitFor(() => expect(onRequestClose).toHaveBeenCalled());
  });

  it('keeps Save enabled for a card without a resource group setting', async () => {
    render(
      <PanelSettingsModal
        open
        title="Sessions Created"
        definition={{ kind: 'preset', settings: ['range'] }}
        onSubmit={vi.fn()}
        onRequestClose={() => {}}
      />,
    );

    expect(
      await screen.findByRole('button', { name: 'button.Save' }),
    ).toBeEnabled();
  });
});
