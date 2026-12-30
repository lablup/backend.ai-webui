// Scenario tests of the Ingress Groups feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';

const LIST = { type: 'route', description: '/admin/ingress-groups' };
const DETAIL = {
  type: 'route',
  description: '/admin/ingress-groups/:ingressGroupId',
};
const PENDING = { type: 'fixme', description: 'Not written yet.' };

test.fixme(
  'Superadmin can view ingress groups',
  {
    tag: ['@scenario', '@sc:ingress-group.view'],
    annotation: [LIST, DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can create an ingress group',
  {
    tag: ['@scenario', '@sc:ingress-group.create'],
    annotation: [LIST, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can edit an ingress group',
  {
    tag: ['@scenario', '@sc:ingress-group.edit'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can delete an ingress group',
  {
    tag: ['@scenario', '@sc:ingress-group.delete'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can register an ingress',
  {
    tag: ['@scenario', '@sc:ingress-group.register-ingress'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can edit an ingress',
  {
    tag: ['@scenario', '@sc:ingress-group.edit-ingress'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can delete an ingress',
  {
    tag: ['@scenario', '@sc:ingress-group.delete-ingress'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can allow a domain or a project to use an ingress group',
  {
    tag: ['@scenario', '@sc:ingress-group.allow'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can stop a domain or a project from using an ingress group',
  {
    tag: ['@scenario', '@sc:ingress-group.disallow'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);
