// @ts-nocheck
/** Accelerator slots whose totals and usage `totalResourceInformation()` collects. */
export const acceleratorResourceSlotNames = [
  'cuda.device',
  'cuda.shares',
  'rocm.device',
  'tpu.device',
  'ipu.device',
  'atom.device',
  'atom-plus.device',
  'atom-max.device',
  'rebel100.device',
  'gaudi2.device',
  'warboy.device',
  'rngd.device',
  'hyperaccel-lpu.device',
  'tt-n300.device',
  'xpu.device',
  'xpu.shares',
] as const;

export class Resources {
  public client: any;
  public resources: any;
  public agents: any;

  constructor(client) {
    this.client = client;
    this.resources = {};
    this._init_resource_values();
  }

  _init_resource_values() {
    this.resources.cpu = {};
    this.resources.cpu.total = 0;
    this.resources.cpu.used = 0;
    this.resources.cpu.percent = 0;
    this.resources.mem = {};
    this.resources.mem.total = 0;
    this.resources.mem.allocated = 0;
    this.resources.mem.used = 0;
    this.resources.gpu = {};
    this.resources.gpu.total = 0;
    this.resources.gpu.used = 0;
    this.resources.fgpu = {};
    this.resources.fgpu.total = 0;
    this.resources.fgpu.used = 0;
    for (const slotName of acceleratorResourceSlotNames) {
      this.resources[slotName] = { total: 0, used: 0 };
    }

    this.resources.agents = {};
    this.resources.agents.total = 0;
    this.resources.agents.using = 0;
    this.agents = [];
  }

  /**
   * Total resource information of Backend.AI cluster.
   *
   * @param {string} status - Resource node status to get information.
   */
  async totalResourceInformation(status = 'ALIVE'): Promise<any> {
    if (this.client.is_admin) {
      let fields = [
        'id',
        'addr',
        'status',
        'first_contact',
        'cpu_cur_pct',
        'mem_cur_bytes',
        'occupied_slots',
        'available_slots',
      ];
      return this.client.agent
        .list(status, fields)
        .then((response) => {
          this._init_resource_values();
          this.agents = response.agents;
          Object.keys(this.agents).map((objectKey) => {
            let value = this.agents[objectKey];
            let occupied_slots = JSON.parse(value.occupied_slots);
            let available_slots = JSON.parse(value.available_slots);
            if ('cpu' in available_slots) {
              this.resources.cpu.total =
                this.resources.cpu.total +
                Math.floor(Number(available_slots.cpu));
            }
            if ('cpu' in occupied_slots) {
              this.resources.cpu.used =
                this.resources.cpu.used +
                Math.floor(Number(occupied_slots.cpu));
            }
            this.resources.cpu.percent =
              this.resources.cpu.percent + parseFloat(value.cpu_cur_pct);

            if (occupied_slots.mem === undefined) {
              occupied_slots.mem = 0;
            }
            this.resources.mem.total =
              parseFloat(this.resources.mem.total) +
              parseInt(
                this.client.utils.changeBinaryUnit(available_slots.mem, 'b'),
              );
            this.resources.mem.allocated =
              parseInt(this.resources.mem.allocated) +
              parseInt(
                this.client.utils.changeBinaryUnit(occupied_slots.mem, 'b'),
              );
            this.resources.mem.used =
              parseInt(this.resources.mem.used) +
              parseInt(
                this.client.utils.changeBinaryUnit(value.mem_cur_bytes, 'b'),
              );

            for (const slotName of acceleratorResourceSlotNames) {
              // `*.shares` slots are fractional; `*.device` slots count whole devices.
              const toAmount = slotName.endsWith('.shares')
                ? (value) => parseFloat(value)
                : (value) => Math.floor(Number(value));
              if (slotName in available_slots) {
                this.resources[slotName].total += toAmount(
                  available_slots[slotName],
                );
              }
              if (slotName in occupied_slots) {
                this.resources[slotName].used += toAmount(
                  occupied_slots[slotName],
                );
              }
            }

            if (isNaN(this.resources.cpu.used)) {
              this.resources.cpu.used = 0;
            }
            if (isNaN(this.resources.mem.used)) {
              this.resources.mem.used = 0;
            }
            if (isNaN(this.resources.gpu.used)) {
              this.resources.gpu.used = 0;
            }
            if (isNaN(this.resources.fgpu.used)) {
              this.resources.fgpu.used = 0;
            }
          });
          // Legacy code
          this.resources.gpu.total = this.resources['cuda.device'].total;
          this.resources.gpu.used = this.resources['cuda.device'].used;
          this.resources.fgpu.used =
            this.resources['cuda.shares'].used.toFixed(2);
          this.resources.fgpu.total =
            this.resources['cuda.shares'].total.toFixed(2);
          this.resources.agents.total = Object.keys(this.agents).length; // TODO : remove terminated agents
          this.resources.agents.using = Object.keys(this.agents).length;
          return Promise.resolve(this.resources);
        })
        .catch((err) => {
          throw err;
        });
    } else {
      return Promise.resolve(false);
    }
  }

  /**
   * user statistics about usage.
   *
   */
  async user_stats(): Promise<any> {
    const rqst = this.client.newSignedRequest(
      'GET',
      '/resource/stats/user/month',
      null,
    );
    // return this.client._wrapWithPromise(rqst);
    return this.client._wrapWithPromise(rqst, false, null);
  }
}
