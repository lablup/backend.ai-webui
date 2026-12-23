/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AdminDeploymentPreset from './AdminDeploymentPreset';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('react-relay', () => ({
  graphql: () => ({}),
  usePreloadedQuery: () => ({
    adminDeploymentRevisionPresets: { items: [], totalCount: 0 },
  }),
  useMutation: () => [vi.fn(), false],
}));

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message: {} }) },
}));

vi.mock('../../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));

vi.mock('./AdminDeploymentPresetTable', () => ({ default: () => null }));

vi.mock('backend.ai-ui', () => ({
  BAIButton: () => null,
  BAIDeleteConfirmModal: ({ target }: { target: string }) => (
    <div>{target}</div>
  ),
  BAIFetchKeyButton: () => null,
  BAIFlex: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  BAIGraphQLPropertyFilter: () => null,
  BAIRuntimeVariantSelect: () => null,
  useBAILogger: () => ({ logger: { error: vi.fn() } }),
  toEntityLabelFilter: vi.fn(),
  entityLabelFilterProperties: () => [],
  useIsLabelableEntityType: () => false,
}));

describe('AdminDeploymentPreset delete modal', () => {
  it('names a deployment preset as what is deleted', () => {
    render(
      <AdminDeploymentPreset
        queryRef={{ variables: {} } as never}
        onReload={vi.fn()}
        tableSettings={{} as never}
      />,
    );

    expect(
      screen.getByText('adminDeploymentPreset.DeploymentPreset'),
    ).toBeInTheDocument();
  });
});
