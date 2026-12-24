/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PolicyQuery, {
  type BAIProjectResourcePolicySelectQuery,
} from '../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import BAIProjectResourcePolicySelect from '../components/fragments/BAIProjectResourcePolicySelect';
import useRefreshedLazyLoadQuery from './useRefreshedLazyLoadQuery';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, Suspense, useEffect, useReducer } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const setup = () => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const form = () => (
    <RelayEnvironmentProvider environment={environment}>
      <ErrorBoundary fallback="error">
        <input aria-label="Name" />
        <Suspense fallback="loading">
          <BAIProjectResourcePolicySelect label="Policy" />
        </Suspense>
      </ErrorBoundary>
    </RelayEnvironmentProvider>
  );
  const answer = (...names: string[]) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: {
          project_resource_policies: names.map((name) => ({ id: name, name })),
        },
      });
    });
  const pending = () => environment.mock.getAllOperations().length;
  return { environment, user, form, answer, pending };
};

describe('useRefreshedLazyLoadQuery, in a resource policy select', () => {
  it('requests once on the first open', async () => {
    const { form, answer, pending } = setup();
    render(form());
    expect(screen.getByText('loading')).toBeInTheDocument();
    await answer('default');
    expect(screen.queryByText('loading')).toBeNull();
    expect(pending()).toBe(0);
  });

  it('shows a policy created right before the form is opened again', async () => {
    const { form, user, answer, pending } = setup();
    const first = render(form());
    await answer('default');
    first.unmount();

    render(form());
    expect(screen.queryByText('loading')).toBeNull();
    expect(pending()).toBe(1);
    await answer('default', 'just-created');
    await user.click(screen.getByRole('button', { name: /Policy/ }));
    expect(
      await screen.findByRole('option', { name: 'just-created' }),
    ).toBeInTheDocument();
  });

  it('keeps the form and the typed value when the refresh fails', async () => {
    const { environment, form, user, answer } = setup();
    const first = render(form());
    await answer('default');
    first.unmount();

    const { rerender } = render(form());
    await user.type(screen.getByLabelText('Name'), 'e2e-project');
    await act(async () => {
      environment.mock.rejectMostRecentOperation(new Error('502'));
    });
    // The error of a `store-and-network` refresh is thrown by the next render.
    rerender(form());
    await user.click(screen.getByRole('button', { name: /Policy/ }));
    expect(screen.getByLabelText('Name')).toHaveValue('e2e-project');
    expect(
      await screen.findByRole('option', { name: 'default' }),
    ).toBeInTheDocument();
  });
});

/** Renders again after the mount for an unchanged value, as jotai's `useAtomValue` does. */
const PoliciesOfAtomReader = () => {
  const [, readAgain] = useReducer((value: number) => value, 0);
  useEffect(() => readAgain(), []);
  const { project_resource_policies } =
    useRefreshedLazyLoadQuery<BAIProjectResourcePolicySelectQuery>(
      PolicyQuery,
      {},
    );
  return project_resource_policies?.map((policy) => policy?.name).join();
};

describe('useRefreshedLazyLoadQuery, in a component that reads an atom', () => {
  it('requests once each time it is opened', async () => {
    const { environment, answer, pending } = setup();
    const open = () =>
      render(
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback="loading">
            <PoliciesOfAtomReader />
          </Suspense>
        </RelayEnvironmentProvider>,
      );
    const first = open();
    expect(pending()).toBe(1);
    await answer('default');
    expect(pending()).toBe(0);
    first.unmount();

    open();
    expect(screen.getByText('default')).toBeInTheDocument();
    expect(pending()).toBe(1);
    await answer('default', 'just-created');
    expect(screen.getByText('default,just-created')).toBeInTheDocument();
    expect(pending()).toBe(0);
  });
});

describe('useRefreshedLazyLoadQuery, in StrictMode', () => {
  it('requests once on the first open, and refreshes when opened again', async () => {
    const { environment, form, answer, pending } = setup();
    const execute = vi.spyOn(environment, 'execute');
    const first = render(<StrictMode>{form()}</StrictMode>);
    await answer('default');
    expect(execute).toHaveBeenCalledTimes(1);
    expect(pending()).toBe(0);
    first.unmount();

    render(<StrictMode>{form()}</StrictMode>);
    expect(pending()).toBe(1);
  });

  it('requests again when the fetch key changes', async () => {
    const { environment, answer, pending } = setup();
    const Policies = ({ fetchKey }: { fetchKey: number }) =>
      useRefreshedLazyLoadQuery<BAIProjectResourcePolicySelectQuery>(
        PolicyQuery,
        {},
        { fetchKey },
      ).project_resource_policies?.length;
    const page = (fetchKey: number) => (
      <StrictMode>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback="loading">
            <Policies fetchKey={fetchKey} />
          </Suspense>
        </RelayEnvironmentProvider>
      </StrictMode>
    );
    const { rerender } = render(page(0));
    await answer('default');
    expect(pending()).toBe(0);
    rerender(page(1));
    expect(pending()).toBe(1);
  });
});
