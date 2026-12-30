/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { IngressGatewayGroupDeleteModalTestQuery } from '../../../__generated__/IngressGatewayGroupDeleteModalTestQuery.graphql';
import { BAIApp } from '../../../app-shim';
import IngressGatewayGroupDeleteModal from './IngressGatewayGroupDeleteModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

const Harness = ({ afterClose }: { afterClose: () => void }) => {
  const [open, setOpen] = useState(true);
  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGatewayGroupDeleteModalTestQuery>(
      graphql`
        query IngressGatewayGroupDeleteModalTestQuery @relay_test_operation {
          ingressGatewayGroup(id: "g1") {
            ...IngressGatewayGroupDeleteModalFragment
          }
        }
      `,
      {},
    );
  return (
    <IngressGatewayGroupDeleteModal
      open={open}
      ingressGatewayGroupFrgmt={ingressGatewayGroup!}
      onRequestClose={() => setOpen(false)}
      onDeleted={() => {}}
      onViewAddresses={() => {}}
      afterClose={afterClose}
    />
  );
};

// `BAIUnmountAfterClose` drops the modal only once it reports the close.
it.each([
  ['refusal', true],
  ['confirmation', false],
])('reports the close of the %s dialog', async (_dialog, isDefault) => {
  const user = userEvent.setup();
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      IngressGatewayGroup: () => ({ name: 'partner-auth', isDefault }),
      IngressGatewayPage: () => ({ totalCount: 0 }),
      IngressFrontendPage: () => ({ totalCount: 0 }),
    }),
  );
  const afterClose = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIApp>
        <Harness afterClose={afterClose} />
      </BAIApp>
    </RelayEnvironmentProvider>,
  );
  const [close] = await screen.findAllByRole('button', {
    name: /close|cancel/i,
  });
  await user.click(close);

  await waitFor(() => expect(afterClose).toHaveBeenCalled());
});
