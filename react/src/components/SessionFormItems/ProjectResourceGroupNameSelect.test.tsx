/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import ProjectResourceGroupNameSelect from './ProjectResourceGroupNameSelect';
import { render, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const renderSelect = (props: { value?: string }) => {
  const environment = createMockEnvironment();
  const onChange = vi.fn();
  const resolve = (
    operation: Parameters<typeof MockPayloadGenerator.generate>[0],
  ) =>
    MockPayloadGenerator.generate(operation, {
      ResourceGroupPage: () => ({
        items: [],
        totalCount: 0,
      }),
    });
  for (let i = 0; i < 6; i++) {
    environment.mock.queueOperationResolver((operation) => {
      const name = operation.request.node.params.name;
      if (name === 'ProjectResourceGroupNameSelectDefaultQuery') {
        return MockPayloadGenerator.generate(operation, {
          ResourceGroupPage: (context) =>
            context.alias === 'defaults'
              ? { items: [{ name: 'the-default' }] }
              : { items: [{ name: 'a-first' }] },
        });
      }
      return resolve(operation);
    });
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ProjectResourceGroupNameSelect
          projectId="project-id"
          autoSelectDefault
          onChange={onChange}
          {...props}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return onChange;
};

describe('ProjectResourceGroupNameSelect', () => {
  it('picks the default resource group while no value is set', async () => {
    const onChange = renderSelect({});
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('the-default'));
  });

  it('clears a name that none of the project resource groups has', async () => {
    const onChange = renderSelect({ value: 'gone' });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(undefined));
  });
});
