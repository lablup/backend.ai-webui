/**
 * One-line identity of a v2 `Image`, drawn by the shared `ImageNodeSimpleTag`
 * row. The tag tokens are parsed from `Image.tag` by `parseImageTag` and
 * drawn from `imageNodeTagFacts`.
 */
import { BAIImageNodeSimpleTagV2Fragment$key } from '../../__generated__/BAIImageNodeSimpleTagV2Fragment.graphql';
import { preserveDotStartCase } from '../../helper';
import { useBAIImageMetaData } from '../provider/BAIMetaDataProvider';
import ImageNodeSimpleTag, { type BAIImageTagFact } from './ImageNodeSimpleTag';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

export type { BAIImageTagFact };

type TagAlias = (tag: string) => string;
/** A tag token as `parseImageTag` returns it. */
type RawTag = { key?: string | null; value?: string | null } | null | undefined;
type KeyedTag = { key: string; value?: string | null };

/** A tag with no key has nothing to alias, so it is not a token. */
const keyedTags = (tags: ReadonlyArray<RawTag> | null | undefined) =>
  _.filter(
    _.compact(tags ?? []),
    (tag): tag is KeyedTag => !_.isEmpty(tag.key),
  );

const toFact = (
  key: string,
  value: string | undefined,
  isCustomized: boolean,
  tagAlias: TagAlias,
): BAIImageTagFact => {
  // A tag's value is nullable on the v1 schema, and `key + undefined` would
  // alias `tensorflow` as `tensorflowundefined` and flip it to a double tag.
  const lookup = key + (value ?? '');
  const aliasedTag = tagAlias(lookup);
  const isDouble =
    _.isEqual(aliasedTag, preserveDotStartCase(lookup)) || isCustomized;
  return {
    key,
    value,
    isCustomized,
    aliasedTag,
    isDouble,
    keyAlias: isDouble ? tagAlias(key) : undefined,
  };
};

const TAG_TOKEN_PATTERN = /^([a-zA-Z_]+)(\d+(\.\d+)*[a-z0-9]*)?$/;

/**
 * Splits `Image.tag` the way the manager does: the first `-` piece is the
 * version and each later piece is a token, a key (letters and `_`) followed by
 * an optional value. A piece that is not a token is dropped.
 *
 * @example
 * parseImageTag('3.9-py39-cuda12.2')
 * // => { version: '3.9', tags: [{ key: 'py', value: '39' }, { key: 'cuda', value: '12.2' }] }
 */
export const parseImageTag = (
  tag: string | null | undefined,
): { version: string; tags: Array<{ key: string; value: string | null }> } => {
  const [version = '', ...pieces] = (tag ?? '').split('-');
  return {
    version,
    tags: _.compact(
      _.map(pieces, (piece) => {
        const matched = TAG_TOKEN_PATTERN.exec(piece);
        return matched ? { key: matched[1], value: matched[2] ?? null } : null;
      }),
    ),
  };
};

/** Display facts for an image's parsed tag tokens, read with its `labels`. */
export const imageNodeTagFacts = (
  tags: ReadonlyArray<RawTag> | null | undefined,
  labels: ReadonlyArray<RawTag> | null | undefined,
  tagAlias: TagAlias,
): Array<BAIImageTagFact> =>
  _.map(keyedTags(tags), (tag) => {
    const isCustomized = _.includes(tag.key, 'customized_');
    // A customized tag's value is a hash; the readable name is in the labels.
    const value = isCustomized
      ? _.find(keyedTags(labels), {
          key: 'ai.backend.customized-image.name',
        })?.value
      : tag.value;
    return toFact(tag.key, value ?? undefined, isCustomized, tagAlias);
  });

export interface BAIImageNodeSimpleTagV2Props {
  /** v2 `Image` fragment. */
  imageFrgmt: BAIImageNodeSimpleTagV2Fragment$key | null;
  withoutTag?: boolean;
  copyable?: boolean;
}

const BAIImageNodeSimpleTagV2: React.FC<BAIImageNodeSimpleTagV2Props> = ({
  imageFrgmt,
  withoutTag = false,
  copyable = true,
}) => {
  'use memo';
  const [, { tagAlias, getBaseImage, getBaseVersion }] = useBAIImageMetaData();
  const image = useFragment(
    graphql`
      fragment BAIImageNodeSimpleTagV2Fragment on Image {
        name
        tag
        architecture
        labels {
          key
          value
        }
      }
    `,
    imageFrgmt,
  );

  if (!image) return null;

  // `name` carries no architecture, and the copy control emits this string,
  // so the suffix is appended.
  const architecture = image.architecture;
  const fullName = architecture ? `${image.name}@${architecture}` : image.name;

  return (
    <ImageNodeSimpleTag
      fullName={fullName}
      name={tagAlias(getBaseImage(fullName))}
      version={getBaseVersion(fullName)}
      architecture={architecture}
      facts={imageNodeTagFacts(
        parseImageTag(image.tag).tags,
        image.labels,
        tagAlias,
      )}
      withoutTag={withoutTag}
      copyable={copyable}
    />
  );
};

export default BAIImageNodeSimpleTagV2;
