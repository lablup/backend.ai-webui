/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useShowSessionCreationError } from './useShowSessionCreationError';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIApp } from 'backend.ai-ui';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The imperative dialog outlives a test, so each test names its own image.

const Trigger = ({ error, image }: { error: unknown; image: string }) => {
  const showSessionCreationError = useShowSessionCreationError();
  return (
    <button
      type="button"
      onClick={() => showSessionCreationError(error, image)}
    >
      fail
    </button>
  );
};

// The shape Relay rejects with when the mutation returns no data.
const relayError = (code: string, message: string) => ({
  message: 'No data returned for operation',
  source: { errors: [{ message, extensions: { code } }] },
});

const fail = async (error: unknown, image: string) => {
  const user = userEvent.setup();
  render(
    <BAIApp>
      <Trigger error={error} image={image} />
    </BAIApp>,
  );
  await user.click(screen.getByRole('button', { name: 'fail' }));
};

describe('useShowSessionCreationError', () => {
  it('says the image is not permitted and whom to ask', async () => {
    await fail(
      relayError('image_create_forbidden', 'Forbidden'),
      'python:3.11',
    );

    expect(
      await screen.findByText('forbidden.CannotStartSession'),
    ).toBeInTheDocument();
    expect(screen.getByText('forbidden.ImageSession')).toBeInTheDocument();
    expect(screen.getByText('python:3.11')).toBeInTheDocument();
    expect(screen.getByText('image_create_forbidden')).toBeInTheDocument();
  });

  it("shows the server's message and code for an unknown code", async () => {
    await fail(
      relayError('widget_create_forbidden', 'no widgets for you'),
      'widget:1',
    );

    expect(await screen.findByText('no widgets for you')).toBeInTheDocument();
    expect(screen.getByText('widget_create_forbidden')).toBeInTheDocument();
    expect(screen.queryByText('widget:1')).not.toBeInTheDocument();
  });

  it('shows the code once for a REST failure that carries it', async () => {
    await fail(
      { message: 'no gadgets', error_code: 'gadget_create_forbidden' },
      'gadget:1',
    );

    expect(await screen.findByText('no gadgets')).toBeInTheDocument();
    expect(screen.getByText('gadget_create_forbidden')).toBeInTheDocument();
  });
});
