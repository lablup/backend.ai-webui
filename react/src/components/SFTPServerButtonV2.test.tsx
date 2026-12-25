/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { SFTPServerButtonV2TestQuery } from '../__generated__/SFTPServerButtonV2TestQuery.graphql';
import { ProjectContextOrNull } from '../types/projectContext';
import SFTPServerButtonV2 from './SFTPServerButtonV2';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * The v2 API has no SFTP session or SFTP resource group yet, so the button is
 * blocked with a notice. The caller-provided `noProjectTooltip` still wins
 * when there is no project.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

const TestRenderer: React.FC<{
  project: ProjectContextOrNull;
  noProjectTooltip?: string;
}> = ({ project, noProjectTooltip }) => {
  'use memo';
  const data = useLazyLoadQuery<SFTPServerButtonV2TestQuery>(
    graphql`
      query SFTPServerButtonV2TestQuery($vfolderId: UUID!)
      @relay_test_operation {
        vfolder(id: $vfolderId) {
          ...SFTPServerButtonV2Fragment
        }
      }
    `,
    { vfolderId: '00000000-0000-0000-0000-000000000000' },
  );
  if (!data.vfolder) return null;
  return (
    <SFTPServerButtonV2
      vfolderNodeFrgmt={data.vfolder}
      project={project}
      noProjectTooltip={noProjectTooltip}
    />
  );
};

const renderButton = (
  project: ProjectContextOrNull,
  noProjectTooltip?: string,
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <TestRenderer project={project} noProjectTooltip={noProjectTooltip} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('SFTPServerButtonV2 blocked button', () => {
  it('is disabled and explains that SFTP is not supported with a project', async () => {
    renderButton({ id: 'passed-project-id', name: 'passed-project-name' });

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    expect(launchButton).toHaveAttribute('aria-disabled', 'true');

    // The tooltip stays on the group because a disabled button swallows hover.
    fireEvent.mouseEnter(launchButton.closest('[role="group"]')!);
    // Astryx opens a tooltip on a move over the trigger, not on entry alone.
    fireEvent.pointerMove(launchButton.closest('[role="group"]')!);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'data.explorer.SFTPServerNotSupported',
    );
  });

  it('shows the caller-provided tooltip when project is null', async () => {
    renderButton(null, 'data.CannotLaunchSessionInAdminMenu');

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    expect(launchButton).toHaveAttribute('aria-disabled', 'true');

    fireEvent.mouseEnter(launchButton.closest('[role="group"]')!);
    // Astryx opens a tooltip on a move over the trigger, not on entry alone.
    fireEvent.pointerMove(launchButton.closest('[role="group"]')!);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'data.CannotLaunchSessionInAdminMenu',
    );
  });
});
