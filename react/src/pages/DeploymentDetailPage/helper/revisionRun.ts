/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { parseModelDefinition } from '../../../helper/deploymentRevisionJson';
import { formatShellCommand } from '../../../helper/parseCliCommand';

interface RevisionRun {
  startupCommand?: string | null;
  modelDefinition?: unknown;
}

/**
 * The command a revision starts with: its own, else the one of its model
 * definition (a deployment not moved to a model deployment keeps it there).
 */
export const startCommandOf = (
  revision: RevisionRun | null | undefined,
): string | null => {
  if (revision?.startupCommand) return revision.startupCommand;
  const service = parseModelDefinition(revision?.modelDefinition)[0]?.service;
  if (service?.command) return service.command;
  return service?.startCommand?.length
    ? formatShellCommand([...service.startCommand])
    : null;
};
