/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
export interface EnvVarConfig {
  variable: string;
  placeholder?: string;
  required?: boolean;
  description?: string;
}

export interface EnvVarFormListValue {
  variable: string;
  value: string;
}
