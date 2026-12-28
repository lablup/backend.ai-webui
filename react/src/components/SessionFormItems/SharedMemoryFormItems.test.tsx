/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { Form } from '../../form-engine';
import SharedMemoryFormItems from './SharedMemoryFormItems';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

const breakpoint = vi.hoisted(() => ({ sm: true }));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => breakpoint,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const renderItems = () =>
  render(
    <Form
      initialValues={{
        resource: { mem: '1027.1072387695312m', shmem: '1025.1998901367188m' },
        enabledAutomaticShmem: false,
      }}
    >
      <SharedMemoryFormItems />
    </Form>,
  );

const shmemGroup = () =>
  screen.getByRole('group', { name: 'resourcePreset.SharedMemory' });

describe('SharedMemoryFormItems', () => {
  it('keeps the SHM prefix inside the field on a wide screen', () => {
    breakpoint.sm = true;
    renderItems();
    expect(shmemGroup()).toHaveTextContent('SHM');
  });

  it('moves the SHM prefix out of the field below sm', () => {
    breakpoint.sm = false;
    renderItems();
    expect(shmemGroup()).not.toHaveTextContent('SHM');
    expect(screen.getByText('SHM', { exact: false })).toBeInTheDocument();
    expect(screen.getByDisplayValue('1025.1998901367188')).toBeInTheDocument();
  });
});
