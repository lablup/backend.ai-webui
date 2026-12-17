/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * The last lines of the container log of one kernel.
 *
 * TODO(needs-backend): the v2 API has no container log query yet. Until it
 * does, the log viewer opens with an empty body.
 */
export const fetchContainerLogs = async (
  _sessionId: string,
  _kernelId: string,
): Promise<string> => '';
