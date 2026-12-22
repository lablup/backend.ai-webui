// @ts-nocheck
export class Resources {
  public client: any;

  constructor(client) {
    this.client = client;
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
