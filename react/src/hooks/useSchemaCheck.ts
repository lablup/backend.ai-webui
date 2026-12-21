/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  loadSchemaValidator,
  validateTextAgainstSchema,
  type SchemaIssue,
  type SchemaTextFormat,
} from '../helper/schemaValidator';
import type { ValidateFunction } from 'ajv';
import { useBAILogger } from 'backend.ai-ui';
import { useRef } from 'react';

/**
 * Checks text with a build-time schema validator and remembers whether the
 * last check could not load it, so a submit can say so (ADR 0050, section 3).
 */
export const useSchemaCheck = () => {
  'use memo';
  const { logger } = useBAILogger();
  const isSkippedRef = useRef(false);

  return {
    /** The issues of `text`; none when the validator cannot be loaded. */
    check: async (
      text: string,
      format: SchemaTextFormat,
      load: () => Promise<{ default: ValidateFunction }>,
    ): Promise<SchemaIssue[]> => {
      try {
        const validate = await loadSchemaValidator(load);
        const issues = await validateTextAgainstSchema(text, format, validate);
        isSkippedRef.current = false;
        return issues;
      } catch (error) {
        logger.warn('Schema validation could not run', error);
        isSkippedRef.current = true;
        return [];
      }
    },
    /** The last check ended without validating its text. */
    wasSkipped: () => isSkippedRef.current,
  };
};
