/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourcePolicyV2SettingModalTestQuery } from '../../../__generated__/ResourcePolicyV2SettingModalTestQuery.graphql';
import ResourcePolicyV2SettingModal from './ResourcePolicyV2SettingModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the update input of the resource policy editor: a slot
 * the policy does not list follows `defaultForUnspecified`, so changing only
 * the default must also send the slot list, or the saved limits differ from
 * the values the form showed.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlots: () => [{ cpu: 'count', mem: 'bytes' }],
    useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
  };
});

const EXISTING_POLICY = {
  entityId: 'b3a7e6a4-1fd4-4c5d-9a6f-0a3f4b8e2c22',
  name: 'existing-policy',
  defaultForUnspecified: 'UNLIMITED',
  totalResourceSlots: [{ slotName: 'cpu', quantity: '4' }],
  maxConcurrentSessions: null,
  maxConcurrentSftpSessions: null,
  maxContainersPerSession: null,
  maxPendingSessionCount: null,
  maxTier: null,
  allowSudo: null,
  containerUidMin: null,
  containerUidMax: null,
  maxSessionCountPerModelSession: null,
  maxCustomizedImageCount: null,
  maxConcurrentLogins: null,
  maxNetworkCount: null,
};

const Host = () => {
  const data = useLazyLoadQuery<ResourcePolicyV2SettingModalTestQuery>(
    graphql`
      query ResourcePolicyV2SettingModalTestQuery {
        adminResourcePolicies {
          items {
            ...ResourcePolicyV2SettingModalFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <ResourcePolicyV2SettingModal
      open
      resourcePolicyFrgmt={data.adminResourcePolicies.items[0]}
      onOk={vi.fn()}
      onCancel={vi.fn()}
    />
  );
};

const renderEditModal = () => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const seenOperations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  const resolve = (operation: OperationDescriptor) => {
    seenOperations.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    environment.mock.queueOperationResolver((next) => resolve(next));
    return MockPayloadGenerator.generate(operation, {
      ResourcePolicy: () => EXISTING_POLICY,
    });
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Host />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { seenOperations };
};

describe('ResourcePolicyV2SettingModal update input', () => {
  it('sends the slot list with a changed default so an unlisted slot stays unlimited', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal();

    await user.click(
      await screen.findByRole('combobox', {
        name: 'resourcePolicy.DefaultForUnspecified',
      }),
    );
    await user.click(await screen.findByText('LIMITED'));
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePolicyV2SettingModalModifyMutation',
      );
      expect(modify).toBeDefined();
      expect(modify?.variables.id).toBe(EXISTING_POLICY.entityId);
      expect(modify?.variables.input).toEqual({
        defaultForUnspecified: 'LIMITED',
        totalResourceSlots: [
          { slotName: 'cpu', quantity: '4' },
          { slotName: 'mem', quantity: null },
        ],
      });
    });
  });
});
