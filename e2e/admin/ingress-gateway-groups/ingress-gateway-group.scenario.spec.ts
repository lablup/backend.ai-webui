// Scenario tests of the Ingress Gateway Groups feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';

const LIST = { type: 'route', description: '/admin/ingress-gateway-groups' };
const DETAIL = {
  type: 'route',
  description: '/admin/ingress-gateway-groups/:ingressGatewayGroupId',
};
const PENDING = { type: 'fixme', description: 'Not written yet.' };

test.fixme(
  'Superadmin can view ingress gateway groups',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.view'],
    annotation: [LIST, DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can create an ingress gateway group',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.create'],
    annotation: [LIST, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can edit an ingress gateway group',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.edit'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can delete an ingress gateway group',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.delete'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can register an ingress gateway',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.register-ingress-gateway'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can edit an ingress gateway',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.edit-ingress-gateway'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can delete an ingress gateway',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.delete-ingress-gateway'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can allow a domain or a project to use an ingress gateway group',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.allow'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);

test.fixme(
  'Superadmin can stop a domain or a project from using an ingress gateway group',
  {
    tag: ['@scenario', '@sc:ingress-gateway-group.disallow'],
    annotation: [DETAIL, PENDING],
  },
  async () => {},
);
