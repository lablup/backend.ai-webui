/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { fetchLauncherImages } from './launcherImages';
import type { Environment, OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

type OperationResolver = (
  operation: OperationDescriptor,
) => ReturnType<typeof MockPayloadGenerator.generate> | Error;

const DOMAIN_ID = 'domain-id';
const PROJECT_ID = 'project-id';

describe('fetchLauncherImages', () => {
  it('keeps the public images when a namespace scope is refused', async () => {
    const environment = createMockEnvironment();
    const namespaceScopes: unknown[] = [];
    // A queued resolver answers one operation: public, domain, project, images.
    const respond: OperationResolver = (operation) => {
      const { name } = operation.request.node.params;
      if (name === 'launcherImagesNamespacesQuery') {
        const { domainIds, projectIds } = operation.request.variables;
        namespaceScopes.push({ domainIds, projectIds });
        // The server refuses the domain scope with `data: null` and errors.
        if (domainIds) return new Error('forbidden');
        return MockPayloadGenerator.generate(operation, {
          ContainerRegistryNamespacePage: () => ({
            totalCount: 1,
            items: [{ entityId: 'namespace-id' }],
          }),
        });
      }
      if (name === 'launcherImagesPublicQuery') {
        return MockPayloadGenerator.generate(operation, {
          ImagePage: () => ({
            totalCount: 1,
            items: [{ entityId: 'public-image' }],
          }),
        });
      }
      return MockPayloadGenerator.generate(operation, {
        ImagePage: () => ({
          totalCount: 1,
          items: [{ entityId: 'project-image' }],
        }),
      });
    };
    for (let i = 0; i < 4; i += 1) {
      environment.mock.queueOperationResolver((operation) =>
        respond(operation),
      );
    }
    const images = await fetchLauncherImages(
      environment as unknown as Environment,
      DOMAIN_ID,
      PROJECT_ID,
    );

    expect(images.map((image) => image.id)).toEqual(
      expect.arrayContaining(['public-image', 'project-image']),
    );
    expect(namespaceScopes).toHaveLength(2);
  });
});
