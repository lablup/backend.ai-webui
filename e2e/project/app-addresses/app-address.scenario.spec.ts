// Scenario tests of the App Addresses feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';

const DETAIL = {
  type: 'route',
  description: '/project/:projectName/app-addresses/:addressId',
};
const PENDING = { type: 'fixme', description: 'Not written yet.' };
const LIST = {
  type: 'route',
  description: '/project/:projectName/app-addresses',
};

test.fixme(
  'User can open the list of app addresses',
  {
    tag: ['@scenario', '@sc:app-address.list'],
    annotation: [
      LIST,
      {
        type: 'fixme',
        description:
          'The test server cannot publish an app address yet (no ingress gateway).',
      },
    ],
  },
  async () => {},
);

test.fixme(
  'User can find and delete the access tokens of the project',
  {
    tag: ['@scenario', '@sc:app-address.list-tokens'],
    annotation: [
      LIST,
      {
        type: 'fixme',
        description:
          'The test server cannot publish an app address yet (no ingress gateway).',
      },
    ],
  },
  async () => {},
);

test.fixme(
  'User can issue an access token from the list of app addresses',
  {
    tag: ['@scenario', '@sc:app-address.issue-token-from-list'],
    annotation: [
      LIST,
      {
        type: 'fixme',
        description:
          'The test server cannot publish an app address yet (no ingress gateway).',
      },
    ],
  },
  async () => {},
);

test.fixme(
  'User can view an app address',
  {
    tag: ['@scenario', '@sc:app-address.view'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can edit an app address',
  {
    tag: ['@scenario', '@sc:app-address.edit'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can move an app address to another ingress gateway group',
  {
    tag: ['@scenario', '@sc:app-address.move'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can see the previous address while an app address moves',
  {
    tag: ['@scenario', '@sc:app-address.view-previous'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can release an app address',
  {
    tag: ['@scenario', '@sc:app-address.release'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can view the access tokens of an app',
  {
    tag: ['@scenario', '@sc:app-address.view-tokens'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can delete an access token of an app',
  {
    tag: ['@scenario', '@sc:app-address.delete-token'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can issue a personal access token of an app',
  {
    tag: ['@scenario', '@sc:app-address.issue-personal-token'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can issue an access token of an app',
  {
    tag: ['@scenario', '@sc:app-address.issue-token'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'User can share an app from its address',
  {
    tag: ['@scenario', '@sc:app-address.share'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);
