/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentIngressFrontendInput } from '../__generated__/GeneralDeploymentModalCreateMutation.graphql';
import type { IngressGatewayGroupOption } from './ingressAddress';

export type PortAccess = 'AUTHENTICATED' | 'PUBLIC' | 'NONE';

/** What the user chose for the address of a port; unset is the default. */
export interface PortAccessValue {
  access?: PortAccess;
  group?: IngressGatewayGroupOption;
  subdomain?: string;
  port?: number | null;
  portEnforcement?: 'STRICT' | 'PREFERRED';
  isDetailed?: boolean;
  /** Why the server refused the address as a whole, with no field to name. */
  refusal?: string;
}

/** The group of each access, unless the user picks another. */
export interface DefaultIngressGatewayGroups {
  status: 'loading' | 'loaded' | 'unreadable';
  AUTHENTICATED?: IngressGatewayGroupOption;
  /** The one the server uses by default, when the project may use it. */
  defaultAuthenticated?: IngressGatewayGroupOption;
  PUBLIC?: IngressGatewayGroupOption;
}

interface PortRow {
  port?: number;
  protocol?: string;
  address?: PortAccessValue;
}

/** Whether the user set any value of the address, so the default is not used. */
export const hasChosenAccess = (value: PortAccessValue | undefined) =>
  !!(value?.access || value?.group || value?.subdomain || value?.port);

/** The field of an address a server refusal names, and its text when in use. */
export const REFUSED_ADDRESS_FIELDS: Record<string, [string, string]> = {
  ingressGatewayGroupId: ['group', 'appAddress.GroupInUse'],
  subdomain: ['subdomain', 'appAddress.NameInUse'],
  port: ['port', 'appAddress.PortInUse'],
  portEnforcement: ['port', 'appAddress.PortInUse'],
};

/** The protocols the server makes an address for. */
export const hasAddressProtocol = (protocol?: string) =>
  protocol === 'HTTP' || protocol === 'PREOPEN';

/**
 * The first port with an address protocol asks for sign-in; the rest none. With
 * the groups unread the server's default applies, which is on the first port
 * only.
 */
export const defaultPortAccess = (
  ports: ReadonlyArray<PortRow | undefined>,
  index: number,
  groups: DefaultIngressGatewayGroups,
): PortAccess =>
  index ===
    (groups.status === 'unreadable'
      ? 0
      : ports.findIndex((row) => hasAddressProtocol(row?.protocol))) &&
  hasAddressProtocol(ports[index]?.protocol) &&
  (groups.status !== 'loaded' || groups.AUTHENTICATED)
    ? 'AUTHENTICATED'
    : 'NONE';

export const resolvePortAccess = (
  value: PortAccessValue | undefined,
  defaultAccess: PortAccess,
  groups: DefaultIngressGatewayGroups,
) => {
  const access = value?.access ?? defaultAccess;
  const group =
    access === 'NONE'
      ? undefined
      : value?.group?.purpose === access
        ? value.group
        : groups[access];
  return { access, group };
};

const toIngressFrontend = (
  targetPort: number,
  group: IngressGatewayGroupOption,
  address: PortAccessValue | undefined,
): DeploymentIngressFrontendInput => ({
  targetPort,
  ingressGatewayGroupId: group.entityId,
  ...(address?.subdomain ? { subdomain: address.subdomain } : {}),
  ...(address?.port
    ? {
        port: address.port,
        portEnforcement: address.portEnforcement ?? 'STRICT',
      }
    : {}),
});

/** The default access of the one address of a model deployment. */
export const defaultModelAccess = (groups: DefaultIngressGatewayGroups) =>
  defaultPortAccess([{ protocol: 'HTTP' }], 0, groups);

/**
 * `ingressFrontends` of an address the user chose; `null` when there is no
 * group to make it in, so the create must not be sent.
 */
export const toChosenIngressFrontends = (
  targetPort: number,
  value: PortAccessValue | undefined,
  groups: DefaultIngressGatewayGroups,
): DeploymentIngressFrontendInput[] | null => {
  const { access, group } = resolvePortAccess(
    value,
    defaultModelAccess(groups),
    groups,
  );
  if (access === 'NONE') return [];
  return group ? [toIngressFrontend(targetPort, group, value)] : null;
};

/**
 * `ingressFrontends` of a create, and the port row of each entry. With the
 * groups unread it is left out, so the server's default applies, unless the
 * user turned that default off.
 */
export const toIngressFrontends = (
  ports: ReadonlyArray<PortRow>,
  groups: DefaultIngressGatewayGroups,
): {
  ingressFrontends?: DeploymentIngressFrontendInput[];
  rows: number[];
} => {
  const rows: number[] = [];
  const ingressFrontends: DeploymentIngressFrontendInput[] = [];
  let isChanged = false;
  ports.forEach(({ port, protocol, address }, index) => {
    if (!hasAddressProtocol(protocol)) return;
    const defaultAccess = defaultPortAccess(ports, index, groups);
    const { access, group } = resolvePortAccess(address, defaultAccess, groups);
    isChanged ||= access !== defaultAccess;
    if (!group) return;
    rows.push(index);
    ingressFrontends.push(toIngressFrontend(port as number, group, address));
  });
  if (groups.status === 'unreadable' && !isChanged) return { rows };
  return { ingressFrontends, rows };
};
