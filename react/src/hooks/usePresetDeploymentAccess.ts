/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { usePresetDeploymentAccessQuery } from '../__generated__/usePresetDeploymentAccessQuery.graphql';
import { parseModelDefinition } from '../helper/deploymentRevisionJson';
import { useBAILogger } from 'backend.ai-ui';
import { useEffect, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

type Response = usePresetDeploymentAccessQuery['response'];

interface PresetDeploymentAccess {
  status: 'loading' | 'loaded' | 'unreadable';
  /** The preset's list; `null` is not specified, empty is no address. */
  frontends?: NonNullable<
    Response['deploymentRevisionPreset']
  >['deploymentDefaults']['ingressFrontends'];
  groups?: NonNullable<
    Response['project']
  >['usableIngressGatewayGroups']['items'];
  /** The port of the model definition the server would use, when known. */
  port?: number;
}

/**
 * What a new deployment takes from its revision preset, or from its runtime
 * variant without one. A variant that reads the folder's definition file leaves
 * the port unknown, whatever the preset names. It reads without suspending.
 */
export const usePresetDeploymentAccess = (
  projectId: string,
  presetId: string | undefined,
  runtimeVariantId: string | undefined,
): PresetDeploymentAccess => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const { logger } = useBAILogger();
  const key = presetId || runtimeVariantId;
  const [answer, setAnswer] = useState<
    PresetDeploymentAccess & { key?: string }
  >({ status: 'loaded' });

  useEffect(() => {
    if (!key) return;
    const subscription = fetchQuery<usePresetDeploymentAccessQuery>(
      relayEnvironment,
      graphql`
        query usePresetDeploymentAccessQuery(
          $projectId: UUID!
          $presetId: UUID!
          $variantId: UUID!
          $skipPreset: Boolean!
          $skipVariant: Boolean!
        ) {
          deploymentRevisionPreset(id: $presetId) @skip(if: $skipPreset) {
            deploymentDefaults {
              ingressFrontends {
                targetPort
                ingressGatewayGroupId
              }
            }
            modelDefinition
            runtimeVariant {
              readsVfolderConfigFiles
              defaultModelDefinition
            }
          }
          runtimeVariant(id: $variantId) @skip(if: $skipVariant) {
            readsVfolderConfigFiles
            defaultModelDefinition
          }
          project(id: $projectId) @skip(if: $skipPreset) {
            usableIngressGatewayGroups(limit: 100) {
              items {
                entityId
                name
                purpose
              }
            }
          }
        }
      `,
      {
        projectId,
        presetId: presetId ?? '',
        variantId: runtimeVariantId ?? '',
        skipPreset: !presetId,
        skipVariant: !!presetId || !runtimeVariantId,
      },
      { fetchPolicy: 'store-or-network' },
    ).subscribe({
      next: (response) => {
        const preset = response.deploymentRevisionPreset;
        if (presetId && !preset) {
          setAnswer({ key, status: 'unreadable' });
          return;
        }
        const variant = preset?.runtimeVariant ?? response.runtimeVariant;
        // The folder's file may name another port than the definitions here.
        const isPortKnowable = variant?.readsVfolderConfigFiles === false;
        setAnswer({
          key,
          status: 'loaded',
          frontends: preset?.deploymentDefaults.ingressFrontends,
          groups: response.project?.usableIngressGatewayGroups.items,
          port: isPortKnowable
            ? (parseModelDefinition(preset?.modelDefinition)[0]?.service
                ?.port ??
              parseModelDefinition(variant.defaultModelDefinition)[0]?.service
                ?.port)
            : undefined,
        });
      },
      error: (error: Error) => {
        logger.error('Failed to read the preset of a new deployment', error);
        setAnswer({ key, status: 'unreadable' });
      },
    });
    return () => subscription.unsubscribe();
  }, [key, projectId, presetId, runtimeVariantId, relayEnvironment, logger]);

  if (!key) return { status: 'loaded' };
  return answer.key === key ? answer : { status: 'loading' };
};
