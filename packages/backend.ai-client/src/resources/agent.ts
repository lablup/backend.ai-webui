// @ts-nocheck
export class Agent {
  public client: any;

  /**
   * Agent API wrapper.
   *
   * @param {Client} client - the Client API wrapper object to bind
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * List computation agents.
   *
   * @param {string} status - Status to query. Should be one of 'ALIVE', 'PREPARING', 'TERMINATING' and 'TERMINATED'.
   * @param {array} fields - Fields to query. Queryable fields are:  'id', 'status', 'region', 'first_contact', 'cpu_cur_pct', 'mem_cur_bytes', 'available_slots', 'occupied_slots'.
   * @param {number} timeout - timeout for the request. Default uses SDK default. (5 sec.)
   */
  async list(
    status = 'ALIVE',
    fields = [
      'id',
      'status',
      'region',
      'first_contact',
      'cpu_cur_pct',
      'mem_cur_bytes',
      'available_slots',
      'occupied_slots',
    ],
    timeout: number = 0,
  ): Promise<any> {
    if (!['ALIVE', 'TERMINATED'].includes(status)) {
      return Promise.resolve(false);
    }
    let q =
      `query($status: String) {` +
      `  agents(status: $status) {` +
      `     ${fields.join(' ')}` +
      `  }` +
      `}`;
    let v = { status: status };
    return this.client.query(q, v, null, timeout);
  }
}
