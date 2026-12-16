import { preserveDotStartCase } from '../../../../helper';
import { BAIImageMetaDataContext } from '../context';
import useBAIIconPath from './useBAIIconPath';
import {
  find,
  first,
  initial,
  isEmpty,
  join,
  last,
  replace,
  split,
  toPairs,
} from 'lodash-es';
import { use } from 'react';

/**
 * Access the image metadata (`resources/image_metadata.json`) provided by
 * `BAIMetaDataProvider`, together with a set of helpers for resolving image
 * icons and humanized tag/name aliases.
 *
 * This mirrors the v1 `useBackendAIImageMetaData` hook from the React app, but
 * reads the metadata from React context (provided by the host app) instead of
 * fetching it, so `backend.ai-ui` stays free of a data-fetching dependency.
 *
 * The returned helpers are null-safe: when no metadata has been provided yet
 * they fall back to sensible defaults (`default.png` icon, identity aliasing).
 */
const useBAIImageMetaData = () => {
  'use memo';
  const metadata = use(BAIImageMetaDataContext);
  const resolveIconPath = useBAIIconPath();

  const getImageMeta = (imageName: string) => {
    // registry/name:tag@architecture
    // cr.backend.ai/multiarch/python:3.9-ubuntu20.04
    // key = python, tags = [3.9, ubuntu20.04]
    if (isEmpty(imageName)) {
      return { key: '', tags: [] as string[] };
    }
    const specs = imageName.split('/');
    try {
      const [key, tag] = (
        specs[specs.length - 1] ||
        specs[specs.length - 2] ||
        ''
      ).split(':');
      // remove architecture string and split by '-'
      const tags = split(first(split(tag, '@')), '-');
      return { key, tags };
    } catch {
      return { key: '', tags: [] as string[] };
    }
  };

  const helpers = {
    getImageMeta,
    /**
     * Full icon URL for the image: the `imagePath` provided via
     * `BAIMetaDataProvider` joined with the icon filename declared in
     * `imageInfo` (falling back to `default.png` for unknown images).
     * Returns `undefined` when no `imagePath` has been provided — the
     * package never resolves an app asset path on its own.
     */
    getImageIcon: (imageName?: string | null) => {
      const iconFileName =
        (imageName && metadata?.imageInfo[getImageMeta(imageName).key]?.icon) ||
        'default.png';
      return resolveIconPath(iconFileName);
    },
    /**
     * Whether the metadata declares a vendor icon for the image, i.e.
     * `getImageIcon` does not resolve to the generic `default.png` fallback.
     */
    hasImageIcon: (imageName?: string | null) =>
      Boolean(
        imageName && metadata?.imageInfo[getImageMeta(imageName).key]?.icon,
      ),
    getBaseVersion: (imageName: string) => {
      return first(split(last(split(imageName, ':')), /[^a-zA-Z\d.]+/)) || '';
    },
    getBaseImage: (imageName: string) => {
      const splitByColon = split(imageName, ':');
      const beforeLastColon = join(initial(splitByColon), ':');
      const lastItemAfterSplitBySlash = last(split(beforeLastColon, '/'));
      return lastItemAfterSplitBySlash || '';
    },
    tagAlias: (tag: string) => {
      if (!metadata) return preserveDotStartCase(tag);
      const matchedPair = find(toPairs(metadata.tagReplace), ([regExpStr]) =>
        new RegExp(regExpStr).test(tag),
      );
      const replaced = matchedPair
        ? replace(tag, new RegExp(matchedPair[0]), matchedPair[1] as string)
        : undefined;
      return metadata.tagAlias[tag] ?? replaced ?? preserveDotStartCase(tag);
    },
  };

  return [metadata, helpers] as const;
};

export default useBAIImageMetaData;
