/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** An image of the launcher's environment select, in the shape the launcher's rules read. */
export type Image = {
  /** The image `entityId`. */
  id: string;
  /** The canonical name, `registry/namespace:tag`. */
  name: string;
  registry: string;
  namespace: string;
  tag: string;
  architecture: string;
  /** The image name without its registry and project, `python` of `cr.backend.ai/stable/python`. */
  base_image_name: string;
  /** The part of the tag before the first `-`. */
  version: string;
  /** The tokens after the version of the tag. */
  tags: Array<{ key: string; value: string | null }>;
  labels: Array<{ key: string; value: string }>;
  resource_limits: Array<{
    key: string;
    min?: string | null;
    max?: string | null;
  }>;
  supported_accelerators: Array<string>;
};

export type ImageEnvironmentFormInput = {
  environments: {
    environment: string;
    version: string;
    image: Image | undefined;
    manual?: string;
    customizedTag?: string;
  };
};
