/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getActAsTarget } from './actAs';

/**
 * Opening this address would sign the app in as the admin: the page navigation
 * to the app login cannot carry the act-as header. While the address is being
 * replaced, `previousAddress` is the one that is open.
 */
export const isAppSignInAsAdmin = (frontend: {
  ingressGatewayGroupPurpose: string;
  previousAddress: { ingressGatewayGroupPurpose: string } | null | undefined;
}): boolean =>
  getActAsTarget() !== null &&
  (frontend.previousAddress ?? frontend).ingressGatewayGroupPurpose !==
    'PUBLIC';
