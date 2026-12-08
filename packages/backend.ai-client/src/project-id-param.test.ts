import { Client, ClientConfig } from './index';
import { describe, expect, it, vi } from 'vitest';

const makeClient = () => {
  const client = new Client(
    new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', 'SESSION'),
    'project-id-param-test',
  );
  const request = vi.spyOn(client, 'newSignedRequest');
  vi.spyOn(client, '_wrapWithPromise').mockResolvedValue({});
  return { client, lastCall: () => request.mock.calls.at(-1) };
};

describe('naming the project by project_id', () => {
  it('lists resource groups by project_id when one is given', async () => {
    const { client, lastCall } = makeClient();
    await client.scalingGroup.list('p', 'p-1');
    expect(lastCall()?.[1]).toBe('/scaling-groups?project_id=p-1');
  });

  it('lists resource groups by name when no project_id is given', async () => {
    const { client, lastCall } = makeClient();
    await client.scalingGroup.list('p');
    expect(lastCall()?.[1]).toBe('/scaling-groups?group=p');
  });

  it('asks the app proxy version of a resource group by project_id', async () => {
    const { client, lastCall } = makeClient();
    await client.scalingGroup.getWsproxyVersion('rg', 'p-1');
    expect(lastCall()?.[1]).toBe(
      '/scaling-groups/rg/wsproxy-version?project_id=p-1',
    );
  });

  it('forwards project_id to create-from-template', async () => {
    const { client, lastCall } = makeClient();
    await client.createSessionFromTemplate('tpl', null, 'sess', {
      project_id: 'p-1',
      cpu: 1,
    });
    const body = lastCall()?.[2] as Record<string, unknown>;
    expect(body.project_id).toBe('p-1');
    expect(body).not.toHaveProperty('group_name');
  });
});
