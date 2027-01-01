/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  fetchLauncherImages,
  launcherImagesQueryOptions,
} from './launcherImages';
import type { Environment, OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

type Payload = ReturnType<typeof MockPayloadGenerator.generate>;

const PROJECT_ID = 'project-id';

const failed = (code: string, data: unknown, path?: Array<string>) =>
  ({
    data,
    errors: [{ message: code, path, extensions: { code } }],
  }) as unknown as Payload;

const setup = (
  respond: (operation: OperationDescriptor) => Payload | Error,
) => {
  const environment = createMockEnvironment();
  const requests: Array<{ name: string; variables: unknown }> = [];
  for (let i = 0; i < 3; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      requests.push({
        name: operation.request.node.params.name,
        variables: operation.request.variables,
      });
      return respond(operation);
    });
  }
  return { environment: environment as unknown as Environment, requests };
};

const page = (
  operation: OperationDescriptor,
  totalCount: number,
  ids: Array<string>,
) =>
  MockPayloadGenerator.generate(operation, {
    ImagePage: () => ({
      totalCount,
      items: ids.map((entityId) => ({ entityId })),
    }),
  });

describe('fetchLauncherImages', () => {
  it("reads every page of the project's images and nothing else, each image once", async () => {
    const { environment, requests } = setup((operation) =>
      operation.request.variables.offset === 0
        ? page(operation, 150, ['first', 'repeated'])
        : page(operation, 150, ['repeated', 'last']),
    );

    const images = await fetchLauncherImages(environment, PROJECT_ID);

    expect(images.map((image) => image.id)).toEqual([
      'first',
      'repeated',
      'last',
    ]);
    expect(requests).toEqual(
      [0, 100].map((offset) => ({
        name: 'launcherImagesQuery',
        variables: { projectId: PROJECT_ID, offset, limit: 100 },
      })),
    );
  });

  it.each([undefined, null])(
    'asks nothing and lists nothing while the project is %s',
    async (projectId) => {
      const { environment, requests } = setup((operation) =>
        page(operation, 1, ['image']),
      );

      expect(
        await launcherImagesQueryOptions(environment, projectId).queryFn(),
      ).toEqual([]);
      expect(requests).toEqual([]);
    },
  );

  it.each([
    ['a project that does not exist', { data: { project: null } } as Payload],
    [
      'a refused project',
      failed('project_read_forbidden', { project: null }, ['project']),
    ],
    [
      'a refused image list',
      failed('image_search_forbidden', { project: null }, [
        'project',
        'images',
      ]),
    ],
    ['a refused request', failed('api_request_forbidden', null)],
  ])('lists nothing for %s', async (_name, payload) => {
    const { environment } = setup(() => payload);

    expect(await fetchLauncherImages(environment, PROJECT_ID)).toEqual([]);
  });

  it.each([
    [
      'a field error without a permission code',
      failed('image_search_internal', { project: null }, ['project', 'images']),
    ],
    [
      'a request error without a permission code',
      failed('api_request_internal', null),
    ],
    ['a network error', new Error('network down')],
  ])('rejects on %s', async (_name, failure) => {
    const { environment } = setup(() => failure);

    await expect(
      fetchLauncherImages(environment, PROJECT_ID),
    ).rejects.toBeDefined();
  });
});
