// @ts-nocheck
export class ScalingGroup {
  public client: any;

  /**
   * The Scaling Group API wrapper.
   *
   * @param {Client} client - the Client API wrapper object to bind
   */
  constructor(client) {
    this.client = client;
  }

  /**
   * @param {string} group - Project (group) name in the caller's domain
   * @param {string} projectId - Project id, sent instead of `group` when given
   */
  async list(group = 'default', projectId?: string): Promise<any> {
    const params = projectId ? { project_id: projectId } : { group };
    const queryString = `/scaling-groups?${new URLSearchParams(params).toString()}`;
    const rqst = this.client.newSignedRequest('GET', queryString, null, null);
    return this.client._wrapWithPromise(rqst);
  }

  /**
   * Get the version of WSProxy for a specific scaling group.
   * (NEW) manager version 21.09.
   *
   * @param {string} scalingGroup - Scaling group name
   * @param {string} projectId - Project id
   */
  async getWsproxyVersion(scalingGroup, projectId): Promise<any> {
    const url = `/scaling-groups/${scalingGroup}/wsproxy-version?${new URLSearchParams({ project_id: projectId }).toString()}`;
    const rqst = this.client.newSignedRequest('GET', url, null, null);
    return this.client._wrapWithPromise(rqst);
  }
}
