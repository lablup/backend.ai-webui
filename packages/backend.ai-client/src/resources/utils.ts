// @ts-nocheck
export class utils {
  public client: any;

  constructor(client) {
    this.client = client;
  }

  /**
   * Returns elapsed time between given start and end time. If end time is not set, calculate from start time to now.
   *
   * @param {string | Date | number} start - start time
   * @param {string | Date | number} end - end time
   * @return {string} - elapsed time
   */
  elapsedTime(start, end) {
    let startDate = new Date(start);
    let endDate;
    if (end === null) {
      endDate = new Date();
    } else {
      endDate = new Date(end);
    }
    // let seconds_total = Math.floor((endDate.getTime() - startDate.getTime()) / 1000);
    // let seconds_cumulative = seconds_total;
    let seconds_cumulative = Math.floor(
      (endDate.getTime() - startDate.getTime()) / 1000,
    );
    let days = Math.floor(seconds_cumulative / 86400);
    seconds_cumulative = seconds_cumulative - days * 86400;
    let hours = Math.floor(seconds_cumulative / 3600);
    seconds_cumulative = seconds_cumulative - hours * 3600;
    let minutes = Math.floor(seconds_cumulative / 60);
    seconds_cumulative = seconds_cumulative - minutes * 60;
    let seconds = seconds_cumulative;
    let result = '';
    if (days !== undefined && days > 0) {
      result = result + String(days) + 'd';
    }
    if (hours !== undefined) {
      result = result + this._padding_zeros(hours, 2) + ':';
    }
    if (minutes !== undefined) {
      result = result + this._padding_zeros(minutes, 2) + ':';
    }
    return result + this._padding_zeros(seconds, 2) + '';
  }

  _padding_zeros(n, width) {
    n = n + '';
    return n.length >= width
      ? n
      : new Array(width - n.length + 1).join('0') + n;
  }
}
