/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DASHBOARD_AGENT_PROFILE } from '../WebUIAssistant/webUIAssistantProfile';
import {
  BOARD_COLUMNS,
  MAX_ROW_SPAN,
  jsonValuesOfReply,
  sanitizeAssistantActions,
  type DashboardAssistantAction,
  type DashboardAssistantCard,
} from './assistantActions';
import { createPanel } from './defaults';
import {
  PANEL_FIELDS_HELP,
  describePanelSources,
  exampleConditionOf,
  inputOfDraft,
  panelDraftOf,
  type PanelSourceSpec,
} from './panelFromRequest';
import { RANGE_LABEL_KEYS, RANGE_PRESETS } from './panelSettings';
import type { PanelInput, PanelPage } from './types';
import type { TFunction } from 'i18next';
import { compact, isPlainObject, omit, uniq, uniqBy } from 'lodash-es';

/** A custom panel on the (draft) board, with the input the panel modal would show. */
export interface DashboardChatPanel {
  id: string;
  title: string;
  input: PanelInput;
}

export interface DashboardChatContext {
  page: PanelPage;
  /** The draft board's cards, so a follow-up request sees what the chat already changed. */
  cards: ReadonlyArray<DashboardAssistantCard>;
  panels: ReadonlyArray<DashboardChatPanel>;
  sources: ReadonlyArray<PanelSourceSpec>;
  /** Pages with board tabs; the member page has a single board. */
  canCreateBoard: boolean;
}

const LAYOUT_TYPES = [
  'show',
  'hide',
  'moveToTop',
  'moveToBottom',
  'resize',
  'setRange',
  'reset',
];

const cardLine = (card: DashboardAssistantCard) =>
  [
    card.id,
    card.title,
    card.shown ? 'on board' : 'not on board',
    card.shown && card.columnSpan
      ? `size ${card.columnSpan}x${card.rowSpan}`
      : undefined,
    card.range !== undefined ? `range ${card.range}` : undefined,
  ]
    .filter(Boolean)
    .join(' | ');

const panelLine = (panel: DashboardChatPanel) =>
  [
    panel.id,
    panel.title,
    panel.input.resourceType,
    panel.input.panelType,
    panel.input.filter
      ? typeof panel.input.filter === 'string'
        ? panel.input.filter
        : JSON.stringify(panel.input.filter)
      : 'no condition',
  ].join(' | ');

/** Worked examples from this board and its sources; a small model follows an example better than a rule. */
const examplesOf = (ctx: DashboardChatContext): string => {
  const card = ctx.cards.find((item) => item.shown);
  const source = ctx.sources.find((item) => exampleConditionOf(item));
  const condition = source && exampleConditionOf(source);
  const [first, second] = ctx.cards;
  const lines = [
    card &&
      `User: Hide the ${card.title} card\n${JSON.stringify({
        reply: `Hid the ${card.title} card.`,
        actions: [{ type: 'hide', id: card.id }],
      })}`,
    source &&
      condition &&
      `User: Add a table of ${source.label.toLowerCase()} whose ${condition.label.toLowerCase()} is ${condition.value}\n${JSON.stringify(
        {
          reply: `Added a table of ${source.label.toLowerCase()}.`,
          actions: [
            {
              type: 'addPanel',
              resourceType: source.key,
              panelType: 'resourceTable',
              title: `${condition.value} ${source.label}`,
              conditions: [
                {
                  property: condition.property,
                  operator: condition.operator,
                  value: condition.value,
                },
              ],
            },
          ],
        },
      )}`,
    ctx.canCreateBoard &&
      first &&
      second &&
      `User: Create a board named Incidents with ${first.title} and ${second.title}\n${JSON.stringify(
        {
          reply: 'Created the Incidents board.',
          actions: [
            { type: 'createBoard', title: 'Incidents' },
            { type: 'show', id: first.id },
            { type: 'show', id: second.id },
          ],
        },
      )}`,
    // Last: a small model repeats the first example's answer before its own.
    `User: How do I start a session?\n${JSON.stringify({ question: true })}`,
  ].filter(Boolean);
  return lines.length ? ['Examples:', ...lines].join('\n') : '';
};

/** The system prompt of the dashboard chat, built from the draft board. */
export const buildDashboardChatPrompt = (ctx: DashboardChatContext): string =>
  [
    DASHBOARD_AGENT_PROFILE.systemPrompt,
    `Page: ${ctx.page} dashboard`,
    'Cards, on-board ones in board order (id | title | state | size in columns x rows | range):',
    ctx.cards.map((card) => `- ${cardLine(card)}`).join('\n'),
    ctx.panels.length
      ? [
          'Custom panels (id | title | source | type | condition):',
          ctx.panels.map((panel) => `- ${panelLine(panel)}`).join('\n'),
        ].join('\n')
      : 'There are no custom panels yet.',
    'Data sources for new panels:',
    describePanelSources(ctx.sources),
    [
      'Actions:',
      '- show {id}, hide {id}, moveToTop {id}, moveToBottom {id}',
      `- resize {id, columnSpan 1-${BOARD_COLUMNS}, rowSpan 1-${MAX_ROW_SPAN}}`,
      `- setRange {id, range: ${RANGE_PRESETS.join(' | ')}} (only cards with a range)`,
      '- reset {} (the default layout)',
      '- addPanel {resourceType, panelType, title, conditions, chartType, groupBy, range}: a new custom panel',
      '- editPanel {id, and only the fields to change}: change a custom panel; conditions replaces its condition',
      ...(ctx.canCreateBoard
        ? [
            '- createBoard {title}: a new empty board; the actions after it fill that board',
          ]
        : []),
      PANEL_FIELDS_HELP,
    ].join('\n'),
    examplesOf(ctx),
    DASHBOARD_AGENT_PROFILE.rules,
  ].join('\n\n');

/** A custom panel's id as the model wrote it, matched loosely like a card id. */
const resolvePanelId = (
  value: unknown,
  panels: ReadonlyArray<DashboardChatPanel>,
): DashboardChatPanel | undefined => {
  if (typeof value !== 'string') return undefined;
  const [id] = sanitizeAssistantActions(
    [{ type: 'hide', id: value }],
    panels.map((panel) => ({ id: panel.id, title: panel.title })),
  ).map((action) => (action.type === 'hide' ? action.id : undefined));
  return panels.find((panel) => panel.id === id);
};

/** The object names at least one condition; all of them may still be rejected. */
const hasConditions = (raw: Record<string, unknown>) =>
  Array.isArray(raw.conditions) && raw.conditions.length > 0;

/** The input an `editPanel` object asks for: the panel's own, with the named fields changed. */
const editedInputOf = (
  raw: Record<string, unknown>,
  panel: DashboardChatPanel,
  sources: ReadonlyArray<PanelSourceSpec>,
): PanelInput | null => {
  const base = panel.input;
  const draft = panelDraftOf(
    {
      resourceType: raw.resourceType ?? base.resourceType,
      panelType: raw.panelType ?? base.panelType,
      title: raw.title ?? base.title,
      conditions: raw.conditions,
      chartType: raw.chartType ?? base.chart?.type,
      groupBy: raw.groupBy ?? base.chart?.groupBy,
      range: raw.range ?? base.range,
    },
    sources,
  );
  if (!draft) return null;
  const sameSource = draft.resourceType === base.resourceType;
  const input = inputOfDraft(draft);
  // On another source the old filter does not apply, so rejected conditions would leave none.
  if (!sameSource && hasConditions(raw) && !input.filter) return null;
  return {
    ...input,
    // An omitted condition keeps the panel's own, which only fits its own source.
    filter:
      'conditions' in raw && !(hasConditions(raw) && !input.filter)
        ? input.filter
        : sameSource
          ? (base.filter ?? null)
          : null,
    order: sameSource ? (base.order ?? null) : null,
    gridView: sameSource ? (base.gridView ?? null) : null,
  };
};

/** The reply text and the checked actions of one chat answer. */
export const parseDashboardChatReply = (
  text: string,
  ctx: DashboardChatContext,
): {
  reply: string;
  actions: Array<DashboardAssistantAction>;
  /** Not a dashboard change: the manual-based assistant answers it instead. */
  isQuestion: boolean;
} => {
  const values = jsonValuesOfReply(text);
  const objects = values.filter(isPlainObject) as Array<
    Record<string, unknown>
  >;
  // Several objects in one reply each carry part of the answer.
  const rawActions = [
    ...objects.flatMap((object) =>
      Array.isArray(object.actions) ? object.actions : [],
    ),
    ...values.filter(Array.isArray).flat(),
  ];
  const actions = rawActions.flatMap(
    (value): Array<DashboardAssistantAction> => {
      if (!isPlainObject(value)) return [];
      const raw = value as Record<string, unknown>;
      if (LAYOUT_TYPES.includes(raw.type as string)) {
        return sanitizeAssistantActions([raw], ctx.cards);
      }
      if (raw.type === 'addPanel') {
        const draft = panelDraftOf(raw, ctx.sources);
        // Named conditions that were all rejected would add an unfiltered panel.
        return draft && !(hasConditions(raw) && !draft.filter)
          ? [{ type: 'addPanel', panel: createPanel(inputOfDraft(draft)) }]
          : [];
      }
      if (raw.type === 'editPanel') {
        const panel = resolvePanelId(raw.id, ctx.panels);
        const input = panel ? editedInputOf(raw, panel, ctx.sources) : null;
        return panel && input
          ? [{ type: 'editPanel', id: panel.id, input }]
          : [];
      }
      if (raw.type === 'createBoard' && ctx.canCreateBoard) {
        const title = typeof raw.title === 'string' ? raw.title.trim() : '';
        return title ? [{ type: 'createBoard', title }] : [];
      }
      return [];
    },
  );
  // A second createBoard would start another empty board and drop what the first collected.
  const firstNewBoard = actions.find((action) => action.type === 'createBoard');
  const oneBoard = actions.filter(
    (action) => action.type !== 'createBoard' || action === firstNewBoard,
  );
  // A model that writes two objects often repeats an action in the second.
  const unique = uniqBy(oneBoard, (action) =>
    action.type === 'addPanel'
      ? JSON.stringify({ ...omit(action.panel, 'id') })
      : JSON.stringify(action),
  );
  const reply =
    objects
      .map((object) => object.reply)
      .find((value): value is string => typeof value === 'string')
      ?.trim() ??
    // Unreadable JSON is not shown as the reply.
    (values.length || text.includes('{') ? '' : text.trim());
  // Prose without JSON is an answer, not a change, so the manual answers it.
  const isQuestion =
    objects.some((object) => object.question === true) ||
    (!values.length && !text.includes('{'));
  return { reply, actions: unique, isQuestion: isQuestion && !unique.length };
};

/** A request phrased as a question; with no effective change it goes to the manual. */
export const looksLikeQuestion = (request: string): boolean =>
  /[?？]\s*$/.test(request) ||
  /^\s*(how|what|where|why|when|which|can i|is there|tell me|explain)\b/i.test(
    request,
  ) ||
  /^\s*(어떻게|무엇|뭐|어디|왜|언제)/.test(request) ||
  /(알려\s*(줘|주세요)|설명해\s*(줘|주세요)?|인가요|나요|까요|니까)\s*[.!]?\s*$/.test(
    request,
  );

/** A request phrased as an instruction, which the dashboard answers even without a change. */
const looksLikeCommand = (request: string): boolean =>
  /^\s*(please\s+)?(show|hide|add|create|make|move|remove|delete|resize|set|reset|put|change|update|turn)\b/i.test(
    request,
  ) || /(줘|주세요|해|하자)\s*[.!]?\s*$/.test(request);

/**
 * Whether the manual answers a request instead of the dashboard: only when
 * nothing changes, and the request reads as a question. The model's
 * {"question":true} decides only a request that reads as neither, because a
 * small model repeats it before answering an instruction.
 */
export const answersFromManual = ({
  request,
  isQuestion,
  hasChange,
}: {
  request: string;
  isQuestion: boolean;
  hasChange: boolean;
}): boolean => {
  if (hasChange) return false;
  if (looksLikeQuestion(request)) return true;
  if (looksLikeCommand(request)) return false;
  return isQuestion;
};

/** One line in the chat for a proposed change. */
export const describeDashboardAction = (
  action: DashboardAssistantAction,
  ctx: Pick<DashboardChatContext, 'cards' | 'panels'>,
  t: TFunction,
): string => {
  const titleOf = (id: string) =>
    ctx.cards.find((card) => card.id === id)?.title ??
    ctx.panels.find((panel) => panel.id === id)?.title ??
    id;
  switch (action.type) {
    case 'reset':
      return t('webuiAssistant.DashboardReset');
    case 'createBoard':
      return t('webuiAssistant.DashboardCreateBoard', { title: action.title });
    case 'addPanel':
      return t('webuiAssistant.DashboardAddPanel', {
        title: action.panel.title || t('webuiAssistant.DashboardNewPanel'),
      });
    case 'editPanel':
      return t('webuiAssistant.DashboardEditPanel', {
        title: action.input.title || titleOf(action.id),
      });
    case 'show':
      return t('webuiAssistant.DashboardShowCard', {
        title: titleOf(action.id),
      });
    case 'hide':
      return t('webuiAssistant.DashboardHideCard', {
        title: titleOf(action.id),
      });
    case 'moveToTop':
      return t('webuiAssistant.DashboardMoveCardToTop', {
        title: titleOf(action.id),
      });
    case 'moveToBottom':
      return t('webuiAssistant.DashboardMoveCardToBottom', {
        title: titleOf(action.id),
      });
    case 'resize': {
      const card = ctx.cards.find((item) => item.id === action.id);
      return t('webuiAssistant.DashboardResizeCard', {
        title: titleOf(action.id),
        columns: action.columnSpan ?? card?.columnSpan,
        rows: action.rowSpan ?? card?.rowSpan,
      });
    }
    case 'setRange':
      return t('webuiAssistant.DashboardSetCardRange', {
        title: titleOf(action.id),
        range: t(RANGE_LABEL_KEYS[action.range]),
      });
  }
};

/** Two example requests built from this board, so each names something that exists here. */
export const dashboardExamplesOf = (
  ctx: DashboardChatContext,
  t: TFunction,
): Array<string> => {
  const shownCards = ctx.cards.filter((card) => card.shown);
  const otherCards = ctx.cards.filter((card) => !card.shown);
  const boardCards = [...otherCards, ...shownCards].slice(0, 2);
  const panelExample =
    ctx.sources.some((source) => source.key === 'session') &&
    t('webuiAssistant.DashboardChatExamplePanel');
  // Adding something is what a user most likely wants; hiding is the last resort.
  const firstExample = otherCards[0]
    ? t('webuiAssistant.DashboardChatExampleShow', {
        title: otherCards[0].title,
      })
    : panelExample ||
      (shownCards[0] &&
        t('webuiAssistant.DashboardChatExampleLayout', {
          title: shownCards[0].title,
        }));
  return uniq(
    compact([
      firstExample,
      // Pages with boards show off a new board; the member page a new panel.
      ctx.canCreateBoard &&
        boardCards.length === 2 &&
        t('webuiAssistant.DashboardChatExampleBoard', {
          first: boardCards[0].title,
          second: boardCards[1].title,
        }),
      panelExample,
    ]),
  ).slice(0, 2);
};
