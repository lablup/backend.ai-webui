// @ts-nocheck
export class Maintenance {
  public client: any;

  /**
   * The Maintenance API wrapper.
   *
   * @param {Client} client - the Client API wrapper object to bind
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * Rescan image from repository
   * @param {string} registry - registry. default is ''
   * @param {string | undefined} project - project.
   */
  async rescan_images(registry = '', project?: string): Promise<any> {
    if (this.client.is_admin === true) {
      let q, v;
      const params: Record<string, string> = {};

      if (registry !== '') {
        registry = decodeURIComponent(registry);
        params.registry = registry;

        if (project !== undefined) {
          // The 'project' parameter is only applicable when 'registry' is provided.
          params.project = project;
        }
      }

      if (Object.keys(params).length > 0) {
        const paramList = Object.keys(params)
          .map((p) => `$${p}: String`)
          .join(', ');
        const argList = Object.keys(params)
          .map((p) => `${p}: $${p}`)
          .join(', ');

        q = `mutation(${paramList}) {
          rescan_images(${argList}) {
            ok msg task_id
          }
        }`;
        v = params;
      } else {
        q = `mutation {
          rescan_images {
            ok msg task_id
          }
        }`;
        v = {};
      }

      return this.client.query(q, v, null);
    } else {
      return Promise.resolve(false);
    }
  }
}
