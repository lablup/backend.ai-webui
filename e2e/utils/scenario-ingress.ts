/**
 * Data the ingress gateway group scenarios prepare and remove. Every group is
 * the test's own: never the default, under a domain no other group has.
 */
import { uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';

type Cleanup = (remove: () => Promise<unknown>) => void;

export async function findIngressGroup(name: string) {
  const { adminIngressGatewayGroups } = await apiGql<{
    adminIngressGatewayGroups: {
      items: {
        entityId: string;
        name: string;
        purpose: string;
        network: string;
        wildcardDomain: string | null;
        httpsPorts: number[];
        tcpPorts: number[];
        allowedClientIps: string[];
        isDefault: boolean;
        ingressGateways: {
          items: {
            entityId: string;
            executionEnvironmentId: string;
            gateway: { namespace: string; name: string } | null;
          }[];
        };
        domains: { items: { domainId: string }[] };
        projects: { items: { projectId: string }[] };
      }[];
    };
  }>(
    `query ($filter: AdminIngressGatewayGroupFilter) {
       adminIngressGatewayGroups(filter: $filter, limit: 1) {
         items {
           entityId name purpose network wildcardDomain httpsPorts tcpPorts
           allowedClientIps isDefault
           ingressGateways(limit: 100) {
             items {
               entityId executionEnvironmentId gateway { namespace name }
             }
           }
           domains(limit: 100) { items { domainId } }
           projects(limit: 100) { items { projectId } }
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminIngressGatewayGroups.items[0];
}

/**
 * Purges the group's ingress gateways, which the server wants gone first, then
 * the group; its domain and project relations go with it.
 */
export async function removeIngressGroup(name: string) {
  const group = await findIngressGroup(name);
  if (!group) return;
  for (const { entityId } of group.ingressGateways.items) {
    await apiGql(
      `mutation ($id: UUID!) { purgeIngressGateway(id: $id) { entityId } }`,
      { id: entityId },
    );
  }
  await apiGql(
    `mutation ($id: UUID!) { purgeIngressGatewayGroup(id: $id) { entityId } }`,
    { id: group.entityId },
  );
}

export const wildcardDomainOf = (name: string) => `${name}.example.test`;

/** A public group by default: the server writes no auth settings to its Gateways. */
export async function createIngressGroup(
  cleanup: Cleanup,
  label: string,
  { purpose = 'PUBLIC' }: { purpose?: 'PUBLIC' | 'AUTHENTICATED' } = {},
) {
  const name = uniqueName(label);
  const wildcardDomain = wildcardDomainOf(name);
  cleanup(() => removeIngressGroup(name));
  const { adminCreateIngressGatewayGroup } = await apiGql<{
    adminCreateIngressGatewayGroup: { entityId: string };
  }>(
    `mutation ($input: CreateIngressGatewayGroupInput!) {
       adminCreateIngressGatewayGroup(input: $input) { entityId }
     }`,
    {
      input: {
        name,
        purpose,
        network: 'EXTERNAL',
        wildcardDomain,
      },
    },
  );
  return {
    entityId: adminCreateIngressGatewayGroup.entityId,
    name,
    wildcardDomain,
  };
}

/** A Kubernetes cluster of the server's own, not one a test registered. */
export async function gatewayCluster() {
  const { adminExecutionEnvironments } = await apiGql<{
    adminExecutionEnvironments: {
      items: { entityId: string; name: string; namespace: string | null }[];
    };
  }>(
    `{ adminExecutionEnvironments(
         filter: { kind: { equals: "kubernetes" } }
         orderBy: [{ name: ASC }]
         limit: 100
       ) { items { entityId name namespace } } }`,
  );
  const cluster = adminExecutionEnvironments.items.find(
    (item) => item.namespace && !item.name.startsWith('e2e-'),
  );
  if (!cluster?.namespace) {
    throw new Error('no Kubernetes cluster with a namespace');
  }
  return { ...cluster, namespace: cluster.namespace };
}

/**
 * An ingress gateway of the group. The server does not look for the Gateway in
 * the cluster, so a name no Gateway has is registered too.
 */
export async function createIngressGateway(groupId: string) {
  const cluster = await gatewayCluster();
  const gatewayName = uniqueName('gw');
  await apiGql(
    `mutation ($input: CreateIngressGatewayInput!) {
       adminCreateIngressGateway(input: $input) { entityId }
     }`,
    {
      input: {
        ingressGatewayGroupId: groupId,
        executionEnvironmentId: cluster.entityId,
        kind: 'kubernetes',
        gateway: { namespace: cluster.namespace, name: gatewayName },
      },
    },
  );
  return { cluster, gatewayName };
}

export async function allowIngressGroup(
  holder: 'Domain' | 'Project',
  holderId: string,
  groupId: string,
) {
  await apiGql(
    `mutation ($input: ${holder}IngressGatewayGroupPairInput!) {
       link${holder}IngressGatewayGroup(input: $input) { __typename }
     }`,
    {
      input: {
        [`${holder.toLowerCase()}Id`]: holderId,
        ingressGatewayGroupId: groupId,
      },
    },
  );
}
