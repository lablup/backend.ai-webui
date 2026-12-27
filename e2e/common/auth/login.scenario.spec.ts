// Scenario tests of the Login feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Login scenarios', { tag: ['@login'] }, () => {
  test.fixme(
    'A user can sign in with the server address and account',
    {
      tag: ['@scenario', '@sc:login.password'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user with a wrong password is refused and sees why',
    {
      tag: ['@scenario', '@sc:login.wrong-password'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user with an inactive account is refused and sees why',
    {
      tag: ['@scenario', '@sc:login.inactive-account'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user who has not verified their email is refused and sees why',
    {
      tag: ['@scenario', '@sc:login.unverified-email'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user blocked after repeated failures sees why',
    {
      tag: ['@scenario', '@sc:login.blocked'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can retry when the account information cannot be read',
    {
      tag: ['@scenario', '@sc:login.retry-account-info'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign out and return to the login screen',
    {
      tag: ['@scenario', '@sc:login.logout'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can pick and remove a saved server address',
    {
      tag: ['@scenario', '@sc:login.endpoint-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change an expired password and sign in',
    {
      tag: ['@scenario', '@sc:login.expired-password'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can end the sign-in on another device and sign in',
    {
      tag: ['@scenario', '@sc:login.concurrent'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can switch accounts and sees the screen of the new account',
    {
      tag: ['@scenario', '@sc:login.account-switch'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user opening an address with an invalid token sees an error',
    {
      tag: ['@scenario', '@sc:login.stoken-invalid'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign in with an address that carries a token',
    {
      tag: ['@scenario', '@sc:login.stoken'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no token issuer.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign in with a one-time password',
    {
      tag: ['@scenario', '@sc:login.totp'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack has no two-factor authentication set up.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign in through an external identity provider',
    {
      tag: ['@scenario', '@sc:login.external-provider'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: An external identity provider has to be set up.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A visitor can sign up for a new account',
    {
      tag: ['@scenario', '@sc:login.signup'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: Sign-up has to be turned on for the server.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the password from a password change link',
    {
      tag: ['@scenario', '@sc:login.change-password-link'],
      annotation: [
        { type: 'route', description: '/change-password' },
        {
          type: 'fixme',
          description:
            'Cannot run: v2 cannot use the password change link screen.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can verify their email from a verification link',
    {
      tag: ['@scenario', '@sc:login.verify-email-link'],
      annotation: [
        { type: 'route', description: '/verify-email' },
        {
          type: 'fixme',
          description:
            'Cannot run: v2 cannot use the email verification screen.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can confirm the login request of another service and return to it',
    {
      tag: ['@scenario', '@sc:login.approve-service'],
      annotation: [
        { type: 'route', description: '/interactive-login' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can approve a CLI login in the browser',
    {
      tag: ['@scenario', '@sc:login.approve-cli'],
      annotation: [
        { type: 'route', description: '/cli-login' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
