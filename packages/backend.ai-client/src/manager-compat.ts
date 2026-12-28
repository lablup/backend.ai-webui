/**
 * The oldest manager release line this branch of the WebUI signs in to
 * (ADR 0052). A line is the first two numbers of a version.
 */
export const MIN_SUPPORTED_MANAGER_LINE = '26.10';

const releaseLine = (version: unknown): [number, number] | null => {
  const matched =
    typeof version === 'string' ? /^\s*(\d+)\.(\d+)/.exec(version) : null;
  return matched ? [Number(matched[1]), Number(matched[2])] : null;
};

/**
 * Whether a manager version is on `minLine` or a later line. Patch and
 * pre-release parts are ignored, and a version without a line is supported.
 */
export function isSupportedManagerVersion(
  version: unknown,
  minLine: string = MIN_SUPPORTED_MANAGER_LINE,
): boolean {
  const line = releaseLine(version);
  const floor = releaseLine(minLine);
  if (!line || !floor) return true;
  return line[0] !== floor[0] ? line[0] > floor[0] : line[1] >= floor[1];
}
