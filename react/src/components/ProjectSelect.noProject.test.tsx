/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * A user with no accessible project is told why the selector cannot be used
 * (#10993).
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import ProjectSelect from './ProjectSelect';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Form } from 'backend.ai-ui';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../hooks/useCurrentUserProjectRoles', () => ({
  useCurrentUserProjectRoles: () => ({ projectAdminIds: [] }),
}));

const accessible = vi.hoisted(() => ({ groups: [] as Array<unknown> }));

vi.mock('../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({
    groups: accessible.groups,
    accessibleProjects: accessible.groups,
  }),
}));

const project = {
  id: 'project-general',
  name: 'coredev',
  type: 'GENERAL',
  is_active: true,
  resource_policy: 'default',
};

describe('ProjectSelect without an accessible project', () => {
  it.each([undefined, 'multiple' as const])(
    'keeps its name, describes the reason and stays closed (mode %s)',
    async (mode) => {
      accessible.groups = [];
      render(
        <Form>
          <Form.Item label="Project">
            <ProjectSelect mode={mode} domain="default" />
          </Form.Item>
        </Form>,
      );

      // 26.9 names a select in a form field by its placeholder.
      const trigger = screen.getByRole('button', {
        name: 'storageHost.quotaSettings.SelectProject',
      });
      expect(trigger).toHaveAccessibleDescription(
        'projectSelect.NoAccessibleProjects',
      );
      expect(trigger).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(trigger);
      expect(trigger).not.toHaveAttribute('aria-expanded', 'true');

      // Still reachable by keyboard, so the reason can be read.
      trigger.focus();
      expect(trigger).toHaveFocus();
    },
  );

  it('is a plain enabled select once a project is accessible', () => {
    accessible.groups = [project];
    render(<ProjectSelect domain="default" aria-label="Project" />);

    const trigger = screen.getByRole('button', { name: /^Project/ });
    expect(trigger).not.toHaveAttribute('aria-disabled', 'true');
    expect(trigger).not.toHaveAccessibleDescription();
  });

  it('gives no reason while the caller itself disables it', () => {
    accessible.groups = [];
    render(<ProjectSelect domain="default" aria-label="Project" disabled />);

    expect(
      screen.getByRole('button', { name: /^Project/ }),
    ).not.toHaveAccessibleDescription();
  });
});
