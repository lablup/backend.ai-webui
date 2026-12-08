import { knownAcceleratorResourceSlotNames } from '../../../backend.ai-ui/src/components/provider/BAIMetaDataProvider/types';
import { Resources, acceleratorResourceSlotNames } from './resources';
import { describe, expect, it } from 'vitest';

const agent = (
  available: Record<string, string>,
  occupied: Record<string, string>,
) => ({
  cpu_cur_pct: '0',
  mem_cur_bytes: '0',
  available_slots: JSON.stringify({ cpu: '1', mem: '1g', ...available }),
  occupied_slots: JSON.stringify({ cpu: '0', mem: '0', ...occupied }),
});

const makeResources = (agents: Array<ReturnType<typeof agent>>) =>
  new Resources({
    is_admin: true,
    agent: { list: async () => ({ agents }) },
    utils: { changeBinaryUnit: () => 0 },
  });

describe('Resources.totalResourceInformation', () => {
  it('collects the same accelerator slots the UI knows about', () => {
    expect([...acceleratorResourceSlotNames]).toEqual([
      ...knownAcceleratorResourceSlotNames,
    ]);
  });

  it('sums Intel XPU devices and shares across agents', async () => {
    const resources = await makeResources([
      agent(
        { 'xpu.device': '2', 'xpu.shares': '1.5' },
        { 'xpu.device': '1', 'xpu.shares': '0.25' },
      ),
      agent({ 'xpu.device': '4', 'xpu.shares': '2.5' }, {}),
    ]).totalResourceInformation();

    expect(resources['xpu.device']).toEqual({ total: 6, used: 1 });
    expect(resources['xpu.shares']).toEqual({ total: 4, used: 0.25 });
  });

  it('keeps the legacy gpu and fgpu fields from the CUDA slots', async () => {
    const resources = await makeResources([
      agent(
        { 'cuda.device': '8', 'cuda.shares': '3.5' },
        { 'cuda.device': '2', 'cuda.shares': '1' },
      ),
    ]).totalResourceInformation();

    expect(resources.gpu).toEqual({ total: 8, used: 2 });
    expect(resources.fgpu).toEqual({ total: '3.50', used: '1.00' });
  });
});
