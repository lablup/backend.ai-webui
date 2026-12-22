// @ts-nocheck
export class ContainerImage {
  public client: any;

  /**
   * The Container image API wrapper.
   *
   * @param {Client} client - the Client API wrapper object to bind
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * install specific container images from registry
   *
   * @param {string} name - name to install. it should contain full path with tags. e.g. lablup/python:3.6-ubuntu18.04
   * @param {string} architecture - architecture to install.
   * @param {object} resource - resource to use for installation.
   * @param {string} registry - registry of image. default is 'index.docker.io', which is public Backend.AI docker registry.
   * @param {string} sessionName - name/token for the install session. Optional -
   *   defaults to `this.client.generateSessionId()` (today's behavior) when
   *   omitted, so existing callers are unaffected.
   */
  async install(
    name,
    architecture,
    resource: object = {},
    registry: string = 'index.docker.io',
    sessionName?: string,
  ): Promise<any> {
    registry = (registry === 'index.docker.io' ? '' : registry + '/').replace(
      /:/g,
      '%3A',
    );
    const sessionId = sessionName || this.client.generateSessionId();
    if (Object.keys(resource).length === 0) {
      resource = {
        cpu: '1',
        mem: '512m',
        enqueueOnly: true,
        type: 'batch',
        startupCommand: 'echo "Image is installed"',
      };
    }
    return this.client
      .createIfNotExists(
        registry + name,
        sessionId,
        resource,
        10000,
        architecture,
      )
      .catch((err) => {
        throw err;
      });
  }
}
