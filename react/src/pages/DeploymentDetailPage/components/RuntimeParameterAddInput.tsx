/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import {
  type RuntimeArg,
  getRuntimeParamDocUrl,
  matchRuntimeParams,
  parseRuntimeArgs,
} from '../helper/runtimeParameterArgs';
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import { Link } from '@lablup/ui-common/Link';
import { usePopover } from '@lablup/ui-common/Popover';
import { Token } from '@lablup/ui-common/Token';
import {
  colorVars,
  radiusVars,
  spacingVars,
  typeScaleVars,
} from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { BAIButton, BAIFlex, BAIText, BAITextInput } from 'backend.ai-ui';
import { ExternalLink } from 'lucide-react';
import React, { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  anchor: {
    width: '100%',
  },
  matchTrigger: {
    minWidth: 'anchor-size(width)',
  },
  // `anchor-size()` only floors the popup width; see EnvVarFormList.
  width: (px: number) => ({
    width: `${px}px`,
  }),
  list: {
    boxSizing: 'border-box',
    width: '100%',
    maxHeight: '320px',
    overflowY: 'auto',
    padding: spacingVars['--spacing-1'],
  },
  option: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacingVars['--spacing-2'],
    width: '100%',
    minWidth: 0,
    padding: spacingVars['--spacing-2'],
    borderRadius: radiusVars['--radius-element'],
    cursor: 'pointer',
    fontSize: typeScaleVars['--text-body-size'],
    color: colorVars['--color-text-primary'],
  },
  optionHighlighted: {
    backgroundColor: colorVars['--color-overlay-hover'],
  },
  verticalRule: {
    width: '1px',
    marginBlock: spacingVars['--spacing-1'],
    backgroundColor: colorVars['--color-border'],
  },
  optionBody: {
    flex: 1,
    minWidth: 0,
  },
  note: {
    padding: spacingVars['--spacing-2'],
  },
  batchRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacingVars['--spacing-2'],
    padding: spacingVars['--spacing-2'],
  },
  // Outside the scrolling list, so the action stays in view.
  batchFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    padding: spacingVars['--spacing-2'],
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: colorVars['--color-border'],
  },
});

type RuntimeParamBatchTag = 'new' | 'update' | 'noChange' | 'unsupported';

export interface RuntimeParamBatchPreviewEntry {
  name: string;
  /** Description of a defined parameter; undefined for a custom argument. */
  label?: string;
  /** What will be shown beside the name, e.g. `8192 → 32768`. */
  change: string;
  tag: RuntimeParamBatchTag;
  /** A custom argument rather than a defined parameter. */
  isCustom: boolean;
  warning?: string;
}

interface RuntimeParameterAddInputProps {
  runtimeVariant: string;
  params: ReadonlyArray<RuntimeVariantPresetDef>;
  addedKeys: ReadonlySet<string>;
  /** Whether a name the server does not define can be added. */
  allowCustom: boolean;
  /** Describes what applying these arguments would do, for the batch preview. */
  describeBatch: (
    args: ReadonlyArray<RuntimeArg>,
  ) => RuntimeParamBatchPreviewEntry[];
  onApply: (args: ReadonlyArray<RuntimeArg>) => void;
  /** Injected by `Form.Item`: the text typed and not applied yet. */
  value?: string;
  /** Injected by `Form.Item`. */
  onChange?: (value: string) => void;
  /** Injected by `Form.Item`, so leaving the field runs its rules. */
  onBlur?: () => void;
  onFocus?: () => void;
  /** Injected by `Form.Item`. */
  id?: string;
}

type SingleOption =
  | { type: 'param'; param: RuntimeVariantPresetDef }
  | { type: 'custom'; name: string };

/** 'model_loading' -> 'Model Loading' */
const formatCategoryLabel = (category: string): string =>
  category
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const FLAG_NAME_RE = /^--?[A-Za-z][\w.-]*$/;

/** The row of a defined parameter in the option list. */
const RuntimeParamOption: React.FC<{
  param: RuntimeVariantPresetDef;
  runtimeVariant: string;
  isAdded: boolean;
  /** The value typed after the name, which picking the option would set. */
  typedValue: string;
}> = ({ param, runtimeVariant, isAdded, typedValue }) => {
  const { t } = useTranslation();
  const { hideExternalLinks } = useEffectiveLoginConfig();
  const docUrl =
    !hideExternalLinks && param.presetTarget === 'ARGS'
      ? getRuntimeParamDocUrl(runtimeVariant, param.key)
      : undefined;
  const defaultText = param.defaultValue
    ? t('modelService.RuntimeParamDefault', { value: param.defaultValue })
    : '';
  const willSetText = typedValue
    ? t('modelService.RuntimeParamWillSet', { value: typedValue })
    : '';
  return (
    <div {...stylex.props(styles.optionBody)}>
      <BAIFlex gap="xs" align="center" wrap="wrap">
        <BAIText monospace strong>
          {param.key}
        </BAIText>
        {/* Right after the flag, where an added row shows it. */}
        {docUrl ? (
          <Link
            href={docUrl}
            target="_blank"
            rel="noreferrer"
            label={t('modelService.RuntimeParamDocs')}
            tooltip={t('modelService.RuntimeParamDocs')}
            tabIndex={-1}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <ExternalLink size="1em" />
          </Link>
        ) : null}
        <Token size="sm" label={param.valueType.toLowerCase()} />
        {param.category ? (
          <Token size="sm" label={formatCategoryLabel(param.category)} />
        ) : null}
        {isAdded ? (
          <Token
            size="sm"
            color="blue"
            label={t('modelService.RuntimeParamAdded')}
          />
        ) : null}
      </BAIFlex>
      {/* Second line: the description, then the default after a rule. */}
      {param.description || defaultText ? (
        <BAIFlex gap="xs" align="stretch" wrap="wrap">
          {param.description ? (
            <BAIText type="secondary" size="sm">
              {param.description}
            </BAIText>
          ) : null}
          {param.description && defaultText ? (
            <span aria-hidden {...stylex.props(styles.verticalRule)} />
          ) : null}
          {defaultText ? (
            <BAIText type="secondary" size="sm">
              {defaultText}
            </BAIText>
          ) : null}
        </BAIFlex>
      ) : null}
      {willSetText ? (
        <div>
          <BAIText type="secondary" size="sm">
            {willSetText}
          </BAIText>
        </div>
      ) : null}
    </div>
  );
};

/**
 * One input that both searches the defined parameters and takes typed
 * arguments (`--flag value`, several at once). Built on `usePopover` for the
 * same reason as `EnvVarNameInput`: `Typeahead` cannot hold free text.
 */
const RuntimeParameterAddInput: React.FC<RuntimeParameterAddInputProps> = ({
  runtimeVariant,
  params,
  addedKeys,
  allowCustom,
  describeBatch,
  onApply,
  value,
  onChange,
  onBlur,
  onFocus,
  id,
}) => {
  const { t } = useTranslation();
  const listboxId = useId();
  const [innerQuery, setInnerQuery] = useState('');
  const query = value ?? innerQuery;
  const setQuery = (next: string) => {
    setInnerQuery(next);
    onChange?.(next);
  };
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [anchorWidth, setAnchorWidth] = useState<number | null>(null);
  const composingRef = useRef(false);
  const inputElRef = useRef<HTMLInputElement | null>(null);
  const pointerActiveRef = useRef(false);
  const suppressFocusOpenRef = useRef(false);

  const popover = usePopover({
    hasLightDismiss: true,
    hasCloseButton: false,
    hasAutoFocus: false,
    role: 'none',
  });

  const knownNames = new Set(params.map((param) => param.key));
  const parsed = parseRuntimeArgs(query, { knownNames });
  const preview = parsed.length > 0 ? describeBatch(parsed) : [];
  // One typed argument for a row that is already there is a change too, so it
  // gets the same preview as several arguments instead of the option list.
  const isBatch =
    parsed.length > 1 ||
    (parsed.length === 1 &&
      parsed[0].value !== '' &&
      (preview[0]?.tag === 'update' || preview[0]?.tag === 'noChange'));

  // Single mode: a typed flag (or known name) carries its value; anything
  // else is search text as a whole, so "prefix cache" matches a description.
  const trimmed = query.trim();
  const single = parsed.length === 1 ? parsed[0] : null;
  const searchName = single ? single.name : trimmed;
  const typedValue = single ? single.value : '';
  const matches = matchRuntimeParams(params, searchName);
  const exactParam = params.find((param) => param.key === searchName);
  const looksLikeFlag = FLAG_NAME_RE.test(searchName);
  const showCustomOption = allowCustom && looksLikeFlag && !exactParam;
  const options: SingleOption[] = [
    ...matches.map((param) => ({ type: 'param' as const, param })),
    ...(showCustomOption
      ? [{ type: 'custom' as const, name: searchName }]
      : []),
  ];
  const batchPreview = isBatch ? preview : [];
  const applicableCount = batchPreview.filter(
    (entry) => entry.tag === 'new' || entry.tag === 'update',
  ).length;

  const getItemId = (index: number) => `${listboxId}-option-${index}`;

  // A click that focuses the input would be read as an outside click by the
  // popover it just opened; defer the show past that click (EnvVarFormList).
  const showList = () => {
    if (pointerActiveRef.current) {
      document.addEventListener(
        'click',
        () =>
          requestAnimationFrame(() => popover.show({ skipAutoFocus: true })),
        { once: true },
      );
    } else {
      popover.show({ skipAutoFocus: true });
    }
  };

  const apply = (args: ReadonlyArray<RuntimeArg>) => {
    onApply(args);
    setQuery('');
    setHighlightedIndex(-1);
    popover.hide();
    suppressFocusOpenRef.current = true;
    inputElRef.current?.focus();
    suppressFocusOpenRef.current = false;
  };

  const applyOption = (option: SingleOption) => {
    apply([
      {
        name: option.type === 'param' ? option.param.key : option.name,
        value: typedValue,
      },
    ]);
  };

  const handleEnter = () => {
    if (isBatch) {
      if (applicableCount > 0) apply(parsed);
      return;
    }
    const highlighted = options[highlightedIndex];
    if (highlighted) {
      applyOption(highlighted);
    } else if (!trimmed) {
      return;
    } else if (exactParam) {
      applyOption({ type: 'param', param: exactParam });
    } else if (showCustomOption && (typedValue || matches.length === 0)) {
      // A full `--flag value` names the flag itself, not the closest match.
      applyOption({ type: 'custom', name: searchName });
    } else if (matches.length > 0) {
      applyOption({ type: 'param', param: matches[0] });
    }
  };

  const batchTagLabel: Record<RuntimeParamBatchTag, string> = {
    new: t('modelService.RuntimeParamTagNew'),
    update: t('modelService.RuntimeParamTagUpdate'),
    noChange: t('modelService.RuntimeParamTagNoChange'),
    unsupported: t('modelService.RuntimeParamTagUnsupported'),
  };
  const batchTagColor: Record<
    RuntimeParamBatchTag,
    'green' | 'blue' | 'gray' | 'orange'
  > = {
    new: 'green',
    update: 'blue',
    noChange: 'gray',
    unsupported: 'orange',
  };

  const popupContent = isBatch ? (
    <div
      id={listboxId}
      role="group"
      aria-label={t('modelService.RuntimeParamBatchTitle', {
        count: batchPreview.length,
      })}
    >
      <div {...stylex.props(styles.list)}>
        <div {...stylex.props(styles.note)}>
          <BAIText type="secondary" size="sm">
            {t('modelService.RuntimeParamBatchTitle', {
              count: batchPreview.length,
            })}
          </BAIText>
        </div>
        {batchPreview.map((entry, index) => (
          <div
            key={`${entry.name}-${index}`}
            {...stylex.props(styles.batchRow)}
          >
            <div {...stylex.props(styles.optionBody)}>
              <BAIFlex gap="xs" align="center" wrap="wrap">
                <BAIText monospace strong>
                  {entry.name}
                </BAIText>
                <BAIText monospace type="secondary">
                  {entry.change}
                </BAIText>
              </BAIFlex>
              <BAIText type="secondary" size="sm">
                {entry.isCustom
                  ? t('modelService.RuntimeParamCustomDescription')
                  : entry.label}
              </BAIText>
              {entry.warning ? (
                <div>
                  <BAIText type="warning" size="sm">
                    {entry.warning}
                  </BAIText>
                </div>
              ) : null}
            </div>
            <Token
              size="sm"
              color={batchTagColor[entry.tag]}
              label={
                entry.isCustom && entry.tag === 'new'
                  ? t('modelService.RuntimeParamCustom')
                  : batchTagLabel[entry.tag]
              }
            />
          </div>
        ))}
      </div>
      <div {...stylex.props(styles.batchFooter)}>
        <BAIButton
          type="primary"
          size="small"
          disabled={applicableCount === 0}
          onClick={() => apply(parsed)}
        >
          {t('modelService.RuntimeParamApply')}
        </BAIButton>
      </div>
    </div>
  ) : (
    <div id={listboxId} role="listbox" {...stylex.props(styles.list)}>
      {options.map((option, index) => (
        <div
          key={option.type === 'param' ? option.param.key : '__custom__'}
          id={getItemId(index)}
          role="option"
          aria-selected={index === highlightedIndex}
          tabIndex={-1}
          onClick={() => applyOption(option)}
          onMouseMove={() => setHighlightedIndex(index)}
          {...stylex.props(
            styles.option,
            index === highlightedIndex && styles.optionHighlighted,
          )}
        >
          {option.type === 'param' ? (
            <RuntimeParamOption
              param={option.param}
              runtimeVariant={runtimeVariant}
              isAdded={addedKeys.has(option.param.key)}
              typedValue={typedValue}
            />
          ) : (
            <div {...stylex.props(styles.optionBody)}>
              <BAIText>
                {t('modelService.RuntimeParamAddCustom', {
                  name: typedValue
                    ? `${option.name} ${typedValue}`
                    : option.name,
                })}
              </BAIText>
              <div>
                <BAIText type="secondary" size="sm">
                  {t('modelService.RuntimeParamCustomDescription')}
                </BAIText>
              </div>
            </div>
          )}
        </div>
      ))}
      {options.length === 0 ? (
        <div {...stylex.props(styles.note)}>
          <BAIText type="secondary">
            {looksLikeFlag && !allowCustom
              ? t('modelService.RuntimeParamNotDefined', { name: searchName })
              : t('modelService.RuntimeParamNoMatch')}
          </BAIText>
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      ref={(el) => {
        if (!el) return;
        popover.triggerRef(el);
        setAnchorWidth(el.getBoundingClientRect().width);
        const ro = new ResizeObserver((entries) => {
          const w = entries[0]?.contentRect.width;
          if (w != null) setAnchorWidth(w);
        });
        ro.observe(el);
        return () => {
          ro.disconnect();
          popover.triggerRef(null);
        };
      }}
      {...stylex.props(styles.anchor)}
    >
      <BAIFlex gap="xs" align="center">
        <div {...stylex.props(styles.optionBody)}>
          <BAITextInput
            ref={(el) => {
              inputElRef.current = el;
            }}
            id={id}
            type="text"
            value={query}
            onChange={(next) => {
              setQuery(next);
              setHighlightedIndex(-1);
              showList();
            }}
            aria-label={t('modelService.RuntimeParamAddLabel')}
            placeholder={t('modelService.RuntimeParamAddPlaceholder')}
            width="100%"
            role="combobox"
            aria-expanded={popover.isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              popover.isOpen && !isBatch && options[highlightedIndex]
                ? getItemId(highlightedIndex)
                : undefined
            }
            onFocus={() => {
              onFocus?.();
              if (suppressFocusOpenRef.current) return;
              showList();
            }}
            onPointerDown={() => {
              pointerActiveRef.current = true;
              document.addEventListener(
                'click',
                () => {
                  pointerActiveRef.current = false;
                },
                { once: true },
              );
            }}
            onBlur={(e) => {
              const next = e.relatedTarget as Node | null;
              const popoverEl = document.getElementById(popover.id);
              if (next && popoverEl?.contains(next)) return;
              if (popover.isOpen) popover.hide();
              onBlur?.();
            }}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={() => {
              composingRef.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !isBatch) {
                e.preventDefault();
                if (!popover.isOpen) showList();
                setHighlightedIndex((i) =>
                  i + 1 >= options.length ? 0 : i + 1,
                );
              } else if (e.key === 'ArrowUp' && !isBatch) {
                e.preventDefault();
                setHighlightedIndex((i) =>
                  i <= 0 ? options.length - 1 : i - 1,
                );
              } else if (e.key === 'Enter') {
                // Never let Enter submit the surrounding form from this input.
                e.preventDefault();
                if (composingRef.current) return;
                handleEnter();
              } else if (e.key === 'Escape' && popover.isOpen) {
                e.preventDefault();
                e.stopPropagation();
                popover.hide();
              }
            }}
          />
        </div>
        {/* Stays when the popup is closed, so typed arguments left in the
            input still have a visible way in. */}
        {parsed.length > 0 && !(isBatch && popover.isOpen) ? (
          <BAIButton
            onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
            onClick={handleEnter}
          >
            {t('modelService.RuntimeParamApply')}
          </BAIButton>
        ) : null}
      </BAIFlex>
      {popover.render(popupContent, {
        placement: 'below',
        alignment: 'start',
        offset: spacingVars['--spacing-1'],
        xstyle:
          anchorWidth != null ? styles.width(anchorWidth) : styles.matchTrigger,
      })}
    </div>
  );
};

export default RuntimeParameterAddInput;
