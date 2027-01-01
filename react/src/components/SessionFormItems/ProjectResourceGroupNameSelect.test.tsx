/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../../__test__/fakeResourceGroups';
import '../../../__test__/matchMedia.mock.js';
import ProjectResourceGroupNameSelect from './ProjectResourceGroupNameSelect';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const GROUPS: FakeResourceGroup[] = [
  { name: 'a-project-only', isDefault: true, usable: false },
  { name: 'b-first', usable: true },
  { name: 'c-second', usable: true },
];

const renderSelect = (
  props: Partial<
    React.ComponentProps<typeof ProjectResourceGroupNameSelect>
  > = {},
  groups: FakeResourceGroup[] = GROUPS,
) => {
  const environment = createMockEnvironment();
  const onChange = vi.fn();
  const queries: Array<{ text: string; variables: Record<string, unknown> }> =
    [];
  _.times(10, () =>
    environment.mock.queueOperationResolver((operation) => {
      queries.push({
        text: operation.request.node.params.text ?? '',
        variables: operation.request.variables,
      });
      return MockPayloadGenerator.generate(operation, {
        ...fakeResourceGroupResolvers(groups),
      });
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ProjectResourceGroupNameSelect
          projectId="project-id"
          autoSelectDefault
          usableOnly
          onChange={onChange}
          {...props}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { onChange, queries };
};

/** The name lookup holds both fields and picks one by `@skip`. */
const expectUsableOnly = (
  queries: ReturnType<typeof renderSelect>['queries'],
) => {
  expect(queries.length).toBeGreaterThan(0);
  _.forEach(queries, ({ text, variables }) => {
    expect(text).toContain('usableResourceGroups');
    if ('skipLinked' in variables) {
      expect(variables.skipLinked).toBe(true);
    } else {
      expect(text).not.toContain('scopedResourceGroups');
    }
  });
};

describe('ProjectResourceGroupNameSelect', () => {
  it('picks the usable default resource group while no value is set', async () => {
    const { onChange, queries } = renderSelect({}, [
      ...GROUPS,
      { name: 'z-default', isDefault: true, usable: true },
    ]);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('z-default'));
    expectUsableOnly(queries);
  });

  it('picks the first usable resource group by name without a default one', async () => {
    const { onChange } = renderSelect();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('b-first'));
  });

  it('clears a name that is linked to the project only', async () => {
    const { onChange, queries } = renderSelect({ value: 'a-project-only' });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(undefined));
    expectUsableOnly(queries);
  });

  it('keeps a usable name', async () => {
    const { onChange, queries } = renderSelect({ value: 'c-second' });
    await screen.findByText('c-second');
    expect(onChange).not.toHaveBeenCalled();
    expectUsableOnly(queries);
  });

  it('lists the usable resource groups and selects one by name', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const { onChange, queries } = renderSelect({ value: 'b-first' });
    await user.click(await screen.findByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: 'c-second' }));
    expect(
      screen.queryByRole('option', { name: 'a-project-only' }),
    ).not.toBeInTheDocument();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('c-second'));
    expectUsableOnly(queries);
  });

  // A deployment dialog hides the select and keeps the deployment's own group.
  it('keeps a group linked to the project only without `usableOnly`', async () => {
    const { onChange } = renderSelect({
      value: 'a-project-only',
      autoSelectDefault: false,
      usableOnly: false,
    });
    await screen.findByText('a-project-only');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ['is not readable', { project: null }],
    ['comes without its groups', { project: { id: 'project-node-id' } }],
  ])('keeps the value when the project %s', async (_name, data) => {
    const environment = createMockEnvironment();
    const onChange = vi.fn();
    _.times(5, () => environment.mock.queueOperationResolver(() => ({ data })));
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <ProjectResourceGroupNameSelect
            projectId="project-id"
            autoSelectDefault
            usableOnly
            value="b-first"
            onChange={onChange}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    await screen.findByText('b-first');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChange).not.toHaveBeenCalled();
  });
});
