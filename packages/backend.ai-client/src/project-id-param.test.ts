import { Client, ClientConfig } from './index';
import { describe, expect, it, vi } from 'vitest';

const makeClient = (managerVersion: string) => {
  const client = new Client(
    new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', 'SESSION'),
    'project-id-param-test',
  );
  client._managerVersion = managerVersion;
  return client;
};

const lastRequest = (client: Client) => {
  const request = vi.spyOn(client, 'newSignedRequest');
  vi.spyOn(client, '_wrapWithPromise').mockResolvedValue({});
  return () => request.mock.calls.at(-1);
};

describe('naming the project by project_id', () => {
  it('sends only project_id to session creation on a manager that takes it', async () => {
    const client = makeClient('26.10.0');
    const call = lastRequest(client);
    await client.createIfNotExists('python:3.12', 'sess', {
      group_name: 'other-project',
      domain: 'default',
      project_id: 'p-1',
      cluster_mode: 'single-node',
      cluster_size: 1,
      maxWaitSeconds: 0,
    });
    const body = call()?.[2] as Record<string, unknown>;
    expect(body.project_id).toBe('p-1');
    expect(body).not.toHaveProperty('group_name');
    expect(body).not.toHaveProperty('domain');
  });

  it('keeps the name and drops project_id on an older manager', async () => {
    const client = makeClient('26.10.0a15');
    const call = lastRequest(client);
    await client.createIfNotExists('python:3.12', 'sess', {
      group_name: 'other-project',
      domain: 'default',
      project_id: 'p-1',
      cluster_mode: 'single-node',
      cluster_size: 1,
      maxWaitSeconds: 0,
    });
    const body = call()?.[2] as Record<string, unknown>;
    expect(body.group_name).toBe('other-project');
    expect(body.domain).toBe('default');
    expect(body).not.toHaveProperty('project_id');
  });

  it('keeps the name when no project_id is given', async () => {
    const client = makeClient('26.10.0');
    const call = lastRequest(client);
    await client.resourcePreset.check({ group: 'p', scaling_group: 'sg' });
    expect(call()?.[2]).toEqual({ group: 'p', scaling_group: 'sg' });
  });

  it('names the project by id on check-presets and the scaling-group API', async () => {
    const client = makeClient('26.10.0');
    const call = lastRequest(client);
    await client.resourcePreset.check({ group: 'p', project_id: 'p-1' });
    expect(call()?.[2]).toEqual({ project_id: 'p-1' });
    await client.scalingGroup.list('p', 'p-1');
    expect(call()?.[1]).toBe('/scaling-groups?project_id=p-1');
    await client.scalingGroup.getWsproxyVersion('sg', 'p-1');
    expect(call()?.[1]).toBe('/scaling-groups/sg/wsproxy-version?project_id=p-1');
  });

  it('names the project by group on an older manager', async () => {
    const client = makeClient('26.9.8');
    const call = lastRequest(client);
    await client.scalingGroup.list('p', 'p-1');
    expect(call()?.[1]).toBe('/scaling-groups?group=p');
    await client.scalingGroup.getWsproxyVersion('sg', 'p-1');
    expect(call()?.[1]).toBe('/scaling-groups/sg/wsproxy-version?group=p-1');
  });
});
