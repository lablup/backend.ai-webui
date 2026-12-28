/**
 * Data of the Environments page scenarios (rules: e2e/README.md). Images have
 * no create mutation: a namespace scan writes them, so a small registry served
 * by the test process gives a test images of its own.
 */
import { apiGql } from './scenario-api';
import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { createHash, randomUUID } from 'crypto';
import { createServer } from 'http';
import type { AddressInfo } from 'net';

export const uniqueName = (kind: string) =>
  `e2e-${kind}-${randomUUID().slice(0, 8)}`;

const MANIFEST = 'application/vnd.docker.distribution.manifest.v2+json';

export interface FakeImage {
  repository: string;
  tag: string;
  labels?: Record<string, string>;
}

/**
 * A registry API v2 on the loopback address that holds `images`. The manager
 * must run on the same host as the tests, which the local stack does.
 */
export async function startRegistry(images: FakeImage[]) {
  const answers = new Map<string, { type: string; body: string }>();
  const digestOf = (body: string) =>
    `sha256:${createHash('sha256').update(body).digest('hex')}`;
  const repositories = [...new Set(images.map((image) => image.repository))];
  for (const { repository, tag, labels } of images) {
    const config = JSON.stringify({
      architecture: 'amd64',
      config: { Labels: { 'ai.backend.kernelspec': '1', ...labels } },
      // Two images must not share a digest.
      author: `${repository}:${tag}`,
    });
    answers.set(`/v2/${repository}/blobs/${digestOf(config)}`, {
      type: 'application/octet-stream',
      body: config,
    });
    answers.set(`/v2/${repository}/manifests/${tag}`, {
      type: MANIFEST,
      body: JSON.stringify({
        mediaType: MANIFEST,
        config: { digest: digestOf(config), size: config.length },
        layers: [{ size: 1048576 }],
      }),
    });
  }
  for (const repository of repositories) {
    answers.set(`/v2/${repository}/tags/list`, {
      type: 'application/json',
      body: JSON.stringify({
        name: repository,
        tags: images
          .filter((image) => image.repository === repository)
          .map((image) => image.tag),
      }),
    });
  }
  answers.set('/v2/_catalog', {
    type: 'application/json',
    body: JSON.stringify({ repositories }),
  });
  answers.set('/v2/', { type: 'application/json', body: '{}' });

  const server = createServer((request, response) => {
    const answer = answers.get((request.url ?? '').split('?')[0]);
    if (!answer) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': answer.type }).end(answer.body);
  });
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

export async function findRegistry(registryName: string) {
  const { adminContainerRegistries } = await apiGql<{
    adminContainerRegistries: {
      items: {
        entityId: string;
        url: string;
        type: string;
        state: string;
        desiredState: string | null;
      }[];
    };
  }>(
    `query ($name: String!) {
       adminContainerRegistries(filter: { registryName: { equals: $name } }) {
         items { entityId url type state desiredState }
       }
     }`,
    { name: registryName },
  );
  return adminContainerRegistries.items.at(0);
}

export async function findImages(registryName: string) {
  const { adminImages } = await apiGql<{
    adminImages: {
      items: {
        entityId: string;
        name: string;
        tag: string;
        state: string;
        resourceLimits: { slotName: string; min: string | null }[];
        labelOverrides: { key: string; value: string | null }[];
      }[];
    };
  }>(
    `query ($name: String!) {
       adminImages(
         filter: {
           registryHost: { equals: $name }
           state: { in: [READY, DELETED] }
         }
         limit: 100
       ) {
         items {
           entityId name tag state
           resourceLimits { slotName min }
           labelOverrides { key value }
         }
       }
     }`,
    { name: registryName },
  );
  return adminImages.items;
}

/** Purges the server of this name with its images, if it is still there. */
export async function removeRegistry(registryName: string): Promise<void> {
  const images = await findImages(registryName);
  // An image that fails to go must not leave the others and the registry.
  const results = await Promise.allSettled(
    images.map(async ({ entityId, state }) => {
      const id = { id: entityId };
      // A purge takes only a deleted image.
      if (state !== 'DELETED') {
        await apiGql(
          `mutation ($id: UUID!) { deleteImage(id: $id) { entityId } }`,
          id,
        );
      }
      await apiGql(
        `mutation ($id: UUID!) { purgeImage(id: $id) { entityId } }`,
        id,
      );
    }),
  );
  const registry = await findRegistry(registryName);
  if (registry && registry.state !== 'PURGING' && !registry.desiredState) {
    await apiGql(
      `mutation ($id: UUID!) { purgeContainerRegistry(id: $id) { entityId } }`,
      { id: registry.entityId },
    );
  }
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) throw failed.reason;
}

export async function createRegistry(
  registryName: string,
  url = 'http://127.0.0.1:9',
): Promise<string> {
  const { adminCreateContainerRegistry } = await apiGql<{
    adminCreateContainerRegistry: { entityId: string };
  }>(
    `mutation ($input: CreateContainerRegistryInput!) {
       adminCreateContainerRegistry(input: $input) { entityId }
     }`,
    { input: { registryName, url, type: 'docker' } },
  );
  return adminCreateContainerRegistry.entityId;
}

export async function createNamespace(
  registryId: string,
  namespace: string,
): Promise<string> {
  const { adminCreateContainerRegistryNamespace } = await apiGql<{
    adminCreateContainerRegistryNamespace: { entityId: string };
  }>(
    `mutation ($input: CreateContainerRegistryNamespaceInput!) {
       adminCreateContainerRegistryNamespace(input: $input) { entityId }
     }`,
    { input: { registryId, namespace, isGlobal: false } },
  );
  return adminCreateContainerRegistryNamespace.entityId;
}

/** Scans the namespace and waits for its images. */
export async function scanNamespace(namespaceId: string): Promise<void> {
  const { scanContainerRegistryNamespace } = await apiGql<{
    scanContainerRegistryNamespace: { id: string };
  }>(
    `mutation ($id: UUID!) {
       scanContainerRegistryNamespace(id: $id) { id }
     }`,
    { id: namespaceId },
  );
  await expect
    .poll(
      async () => {
        const { node } = await apiGql<{ node: { state: string } }>(
          `query ($id: ID!) {
             node(id: $id) {
               ... on ContainerRegistryNamespaceScan { state }
             }
           }`,
          { id: scanContainerRegistryNamespace.id },
        );
        return node.state;
      },
      { timeout: 30_000 },
    )
    .toBe('SUCCEEDED');
}

/**
 * A registry server of the test's own with one namespace and the scanned
 * `images`. The cleanup is registered before anything is made.
 */
export async function createScannedImages(
  cleanup: (remove: () => Promise<unknown>) => void,
  images: FakeImage[],
) {
  const registryName = `${uniqueName('registry')}.example.test`;
  const registry = await startRegistry(images);
  cleanup(registry.close);
  cleanup(() => removeRegistry(registryName));
  const registryId = await createRegistry(registryName, registry.url);
  const namespace = images[0].repository.split('/')[0];
  const namespaceId = await createNamespace(registryId, namespace);
  await scanNamespace(namespaceId);
  return { registryName, registryId, namespaceId };
}

export async function getDomainId(): Promise<string> {
  const { myUser } = await apiGql<{ myUser: { domainId: string } }>(
    `{ myUser { domainId } }`,
  );
  return myUser.domainId;
}

/** A project of the test's own, removed by the cleanup. */
export async function createProject(
  cleanup: (remove: () => Promise<unknown>) => void,
) {
  const name = uniqueName('project');
  const { createProject } = await apiGql<{
    createProject: { entityId: string };
  }>(
    `mutation ($input: CreateProjectInput!) {
       createProject(input: $input) { entityId }
     }`,
    { input: { domainId: await getDomainId(), name } },
  );
  cleanup(async () => {
    for (const removal of ['deleteProject', 'purgeProject']) {
      await apiGql(
        `mutation ($id: UUID!) { ${removal}(id: $id) { entityId } }`,
        { id: createProject.entityId },
      );
    }
  });
  return { name, id: createProject.entityId };
}

/**
 * The number input of a size field. The unit inputs have no accessible name of
 * their own, so this finds the form item that shows the label.
 */
export function sizeInput(scope: Locator, label: string): Locator {
  return scope
    .getByText(new RegExp(`^${label}(\\s*\\(optional\\))?$`))
    .locator('xpath=ancestor::div[.//input][1]')
    .getByRole('spinbutton');
}
