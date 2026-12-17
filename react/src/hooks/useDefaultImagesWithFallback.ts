/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  getImageFullName,
  parseImageString,
  resolveImageFullName,
} from '../helper';
import { launcherImagesQueryOptions } from '../helper/launcherImages';
import type { Image } from '../helper/launcherImages';
import { useCurrentDomain } from './index';
import { useCurrentProjectValue } from './useCurrentProject';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import { useQueryClient } from '@tanstack/react-query';
import { useBAILogger } from 'backend.ai-ui';
import { atom, useAtom } from 'jotai';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent } from 'react';
import { useRelayEnvironment } from 'react-relay';

/**
 * The launcher's image list: the public images and those of the registry
 * namespaces of the domain and the current project.
 */
// TODO(needs-backend): the image filters have no "installed on an agent"
// condition, so every image is a candidate.
const useFetchLauncherImages = () => {
  'use memo';
  const relayEnv = useRelayEnvironment();
  const queryClient = useQueryClient();
  const { id: domainId } = useCurrentDomain();
  const { id: projectId } = useCurrentProjectValue();
  return () =>
    queryClient.fetchQuery(
      launcherImagesQueryOptions(relayEnv, domainId, projectId ?? undefined),
    );
};

// The image found in the image list while the setting is empty; a set value always wins.
const defaultFileBrowserImageFallbackAtom = atom<string | null | undefined>(
  undefined,
);
const systemSSHImageFallbackAtom = atom<string | null | undefined>(undefined);
const configuredImage = (image: string | undefined) =>
  _.isEmpty(image) ? undefined : image;
const systemSSHImageInfoAtom = atom<Image>();

export const useDefaultFileBrowserImageWithFallback = () => {
  'use memo';
  const configured = configuredImage(
    useEffectiveLoginConfig().defaultFileBrowserImage,
  );
  const [fallback, setFallback] = useAtom(defaultFileBrowserImageFallbackAtom);
  const fetchImages = useFetchLauncherImages();

  const getImage = useEffectEvent(() => {
    if (configured === undefined && fallback === undefined) {
      // TODO: Currently, file browser filtering by server-side is not supported.
      // Once supported, modify the query to fetch only relevant images.
      fetchImages()
        .then((images) =>
          images.filter((image) =>
            image.labels.find(
              (label) =>
                label.key === 'ai.backend.service-ports' &&
                label.value?.toLowerCase().includes('filebrowser'),
            ),
          ),
        )
        .then(async (filebrowserImages) => {
          const firstImage = _.first(filebrowserImages);
          setFallback(firstImage ? getImageFullName(firstImage) : null);
        })
        .catch(() => {
          // in case of error, set null to disable file browser button
          setFallback(null);
        });
    }
  });

  useEffect(() => {
    getImage();
  }, [configured]);

  return configured ?? fallback;
};

export const useDefaultSystemSSHImageWithFallback = () => {
  'use memo';
  const configured = configuredImage(useEffectiveLoginConfig().systemSSHImage);
  const [fallback, setFallback] = useAtom(systemSSHImageFallbackAtom);
  const [systemSSHImageInfo, setSystemSSHImageInfo] = useAtom(
    systemSSHImageInfoAtom,
  );
  const fetchImages = useFetchLauncherImages();

  const getImage = useEffectEvent(() => {
    if (configured === undefined && fallback === undefined) {
      // TODO: Currently, SSH/SFTP filtering by server-side is not supported.
      // Once supported, modify the query to fetch only relevant images.
      fetchImages()
        .then((images) =>
          images.filter((image) =>
            image.labels.find(
              (label) =>
                label.key === 'ai.backend.role' &&
                label.value?.toLowerCase().includes('system'),
            ),
          ),
        )
        .then(async (sshImages) => {
          const firstImage = _.first(sshImages);
          setFallback(firstImage ? getImageFullName(firstImage) : null);
          setSystemSSHImageInfo(firstImage || undefined);
        })
        .catch(() => {
          // in case of error, set null to disable SFTP button
          setFallback(null);
        });
    }
  });

  useEffect(() => {
    getImage();
  }, [configured]);

  return {
    systemSSHImage: configured ?? fallback,
    // Describes the fallback image only.
    systemSSHImageInfo: configured ? undefined : systemSSHImageInfo,
  };
};

/**
 * Resolve a possibly-partial image reference into a full
 * `registry/namespace:tag@arch` name, using the registered image list.
 *
 * `ImageEnvironmentSelectFormItems` performs this matching for the session
 * launcher form, but launch paths that never render that form (the Start from
 * URL import features) previously passed the configured string straight to the
 * manager. A documented partial value such as `cr.backend.ai/stable/python`
 * then reached the manager verbatim, which resolves it to a `:latest` tag that
 * is not registered, failing the launch (FR-3462).
 *
 * A fully-qualified reference skips the lookup entirely, and anything that
 * cannot be resolved is returned unchanged so the server keeps reporting the
 * misconfiguration exactly as before.
 */
export const useResolveImageReference = () => {
  'use memo';
  const fetchImages = useFetchLauncherImages();
  const { logger } = useBAILogger();

  const resolveImageReference = async (
    imageString: string | undefined,
  ): Promise<string | undefined> => {
    if (!imageString) return imageString;

    const { hasTag, hasArch } = parseImageString(imageString);
    // Already fully qualified — no lookup needed.
    if (hasTag && hasArch) return imageString;

    try {
      // The same candidate set as `ImageEnvironmentSelectFormItems`, so both
      // launch paths resolve a reference to the same image.
      const images = await fetchImages();
      return resolveImageFullName(imageString, images) ?? imageString;
    } catch (error) {
      // Keep the original value so the launch surfaces the server-side error
      // instead of silently doing nothing.
      logger.debug(
        'Failed to query images while resolving an image reference; keeping the original value',
        { imageString, error },
      );
      return imageString;
    }
  };

  return resolveImageReference;
};
