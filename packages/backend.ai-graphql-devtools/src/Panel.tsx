import "./Panel.css";
import { manipulateGraphQLQueryWithClientDirectives } from "./graphql-transformer";
import { hasGraphQLErrors, parseJson, printJson } from "./json";
import {
  addEntry,
  clearEntries,
  getEntries,
  getIsPreserved,
  type LogEntry,
  type NewEntry,
  panelFetch,
  setIsPreserved,
  type Source,
  subscribe,
} from "./traffic";
import {
  buildSchema,
  type DocumentNode,
  type GraphQLError,
  GraphQLSchema,
  Kind,
  type OperationDefinitionNode,
  parse,
  printSchema,
  validate,
} from "graphql";
import { tokenize } from "@lablup/ui-common/CodeBlock";
import { graphql } from "@lablup/ui-common/CodeBlock/languages/graphql";
import { CodeEditor } from "@lablup/ui-common/lab";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";

declare global {
  var backendaiclient:
    | {
        ready?: boolean;
        requestTimeout: number;
        _config: { connectionMode?: string };
        isManagerVersionCompatibleWith?(version: string): boolean;
        newSignedRequest(
          method: string,
          path: string,
          body: unknown,
        ): RequestInit & { uri: string };
      }
    | null
    | undefined;
}

// GraphQL is a language value, not a built-in name, so it goes through the
// `tokenizer` prop. One function: CodeEditor re-highlights when it changes.
const tokenizeGraphQL = (code: string) => tokenize(code, graphql);

let schemaPromise: Promise<GraphQLSchema> | undefined;
let schemaScrollTop = 0;

function loadSchema(): Promise<GraphQLSchema> {
  schemaPromise ??= fetch("/__graphql-devtools/schema.graphql")
    .then((response) => {
      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status} ${response.statusText}`.trimEnd(),
        );
      }
      return response.text();
    })
    .then((sdl) => {
      const config = buildSchema(sdl, {
        assumeValidSDL: true,
        noLocation: true,
      }).toConfig();
      return new GraphQLSchema({
        ...config,
        types: config.types.filter((type) => !/^(join|link)__/.test(type.name)),
        directives: config.directives.filter(
          (directive) => !/^(join__|link$)/.test(directive.name),
        ),
      });
    })
    .catch((error: unknown) => {
      schemaPromise = undefined;
      throw error;
    });
  return schemaPromise;
}

/** `line:column message` for each way `text` breaks the schema. */
function schemaErrors(text: string, schema: GraphQLSchema): string[] {
  let errors: readonly GraphQLError[];
  try {
    errors = validate(schema, parse(text));
  } catch (error) {
    errors = [error as GraphQLError];
  }
  return errors.map((error) => {
    const location = error.locations?.[0];
    return location
      ? `${location.line}:${location.column} ${error.message}`
      : error.message;
  });
}

function operationLabel(operation: OperationDefinitionNode) {
  const [first] = operation.selectionSet.selections;
  const rootField = "name" in first ? first.name.value : undefined;
  return [operation.operation, operation.name?.value ?? rootField]
    .filter(Boolean)
    .join(" ");
}

const textboxOf = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>('[role="textbox"]');

// CodeEditor's scroll container is the root's only child.
const scrollerOf = (root: HTMLElement | null) => root?.firstElementChild;

interface EditorProps {
  kind: "query" | "variables" | "result" | "schema";
  value: string;
  editorRef?: RefObject<HTMLDivElement | null>;
  onChange?: (value: string) => void;
}

const EDITOR_LABEL: Record<EditorProps["kind"], string> = {
  query: "Query",
  variables: "Variables",
  result: "Result",
  schema: "Schema",
};

const noop = () => undefined;

const Editor = ({ kind, value, editorRef, onChange }: EditorProps) => {
  "use memo";
  const ownRef = useRef<HTMLDivElement>(null);
  const rootRef = editorRef ?? ownRef;
  const isGraphQL = kind === "query" || kind === "schema";

  useLayoutEffect(() => {
    if (kind !== "schema") return;
    const scroller = scrollerOf(rootRef.current);
    if (scroller) scroller.scrollTop = schemaScrollTop;
    return () => {
      schemaScrollTop = scroller?.scrollTop ?? 0;
    };
  }, [kind, rootRef]);

  useEffect(() => {
    if (isGraphQL) textboxOf(rootRef.current)?.focus();
  }, [isGraphQL, rootRef]);

  return (
    <CodeEditor
      ref={rootRef}
      className={
        kind === "variables"
          ? "bai-gql-devtools__editor bai-gql-devtools__editor--variables"
          : "bai-gql-devtools__editor"
      }
      data-testid={`gql-devtools-${kind}`}
      label={EDITOR_LABEL[kind]}
      value={value}
      onChange={onChange ?? noop}
      language={isGraphQL ? "graphql" : "json"}
      tokenizer={isGraphQL ? tokenizeGraphQL : undefined}
      isReadOnly={kind === "result" || kind === "schema"}
      // The schema is tens of thousands of lines; the gutter renders one
      // element per line.
      hasLineNumbers={kind !== "schema"}
    />
  );
};

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} kB`;
}

function summary(entry: LogEntry) {
  return [
    new Date(entry.time).toLocaleTimeString(),
    statusText(entry),
    entry.duration !== undefined && `${entry.duration} ms`,
    entry.size !== undefined && formatSize(entry.size),
  ]
    .filter((part) => part !== false && part !== undefined)
    .join(" · ");
}

type ViewerLanguage = "graphql" | "json" | "plaintext";

interface ViewerProps {
  language: ViewerLanguage;
  value: string;
  isSmall?: boolean;
  testId: string;
}

const Viewer = ({ language, value, isSmall, testId }: ViewerProps) => {
  "use memo";
  return (
    <CodeEditor
      className={
        isSmall
          ? "bai-gql-devtools__editor bai-gql-devtools__editor--variables"
          : "bai-gql-devtools__editor"
      }
      data-testid={testId}
      label={testId}
      value={value}
      onChange={noop}
      language={language}
      tokenizer={language === "graphql" ? tokenizeGraphQL : undefined}
      isReadOnly
      hasLineNumbers
    />
  );
};

function statusTone(entry: LogEntry) {
  const is2xx =
    entry.status !== undefined && entry.status >= 200 && entry.status < 300;
  if (is2xx && entry.hasGraphQLErrors) return "warning";
  if (entry.state === "error" || entry.state === "interrupted") return "error";
  if (entry.status === undefined) return undefined;
  if (entry.status >= 400) return "error";
  return is2xx ? "success" : undefined;
}

function statusText(entry: LogEntry) {
  if (entry.status === undefined) return entry.state;
  if (statusTone(entry) === "warning")
    return `${entry.status} · GraphQL errors`;
  return entry.state === "ok"
    ? String(entry.status)
    : `${entry.status} · ${entry.state}`;
}

function responseView(entry: LogEntry): {
  language: ViewerLanguage;
  text: string;
} {
  return parseJson(entry.response) === undefined
    ? { language: "plaintext", text: entry.response }
    : { language: "json", text: printJson(entry.response) };
}

const HeaderRows = ({
  title,
  list,
}: {
  title: string;
  list: [string, string][];
}) => (
  <>
    <tr>
      <th colSpan={2} className="bai-gql-devtools__headers-title">
        {title}
      </th>
    </tr>
    {list.length ? (
      list.map(([name, value], index) => (
        <tr key={`${name}-${index}`}>
          <td className="bai-gql-devtools__headers-name">{name}</td>
          <td>{value}</td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan={2}>(none)</td>
      </tr>
    )}
  </>
);

const CopyButton = ({
  text,
  testId,
  label = "Copy",
}: {
  text: string;
  testId: string;
  label?: string;
}) => {
  "use memo";
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      type="button"
      className="bai-gql-devtools__button bai-gql-devtools__button--small"
      data-testid={testId}
      onClick={() => {
        // `navigator.clipboard` is undefined outside a secure context.
        try {
          navigator.clipboard.writeText(text).then(
            () => setState("copied"),
            () => setState("failed"),
          );
        } catch {
          setState("failed");
        }
      }}
    >
      {state === "copied"
        ? "Copied"
        : state === "failed"
          ? "Copy failed"
          : label}
    </button>
  );
};

const SectionBar = ({
  title,
  text,
  testId,
  children,
}: {
  title: string;
  text: string;
  testId: string;
  children?: ReactNode;
}) => (
  <div className="bai-gql-devtools__toolbar">
    <span className="bai-gql-devtools__label">{title}</span>
    <span className="bai-gql-devtools__actions">
      {children}
      <CopyButton text={text} testId={testId} />
    </span>
  </div>
);

// The body a GraphQL client would POST, ready to paste into another tool; numbers keep their source text.
const requestBodyText = (entry: LogEntry) =>
  JSON.stringify(
    { query: entry.query, variables: parseJson(entry.variables) ?? {} },
    null,
    2,
  );

const headersText = (title: string, list: [string, string][]) =>
  [`# ${title}`, ...list.map(([name, value]) => `${name}: ${value}`)].join(
    "\n",
  );

const DETAIL_TABS = ["Request", "Response", "Headers"] as const;

interface EntryDetailProps {
  entry: LogEntry;
  isRunning: boolean;
  onOpen: (entry: LogEntry) => void;
}

const EntryDetail = ({ entry, isRunning, onOpen }: EntryDetailProps) => {
  "use memo";
  const [tab, setTab] = useState<(typeof DETAIL_TABS)[number]>("Request");
  const [type, ...rest] = entry.label.split(" ");
  const isTyped = ["query", "mutation", "subscription"].includes(type);
  const tone = statusTone(entry);
  const response = responseView(entry);
  return (
    <div className="bai-gql-devtools__detail" data-testid="gql-devtools-detail">
      <div className="bai-gql-devtools__toolbar">
        <span className="bai-gql-devtools__entry-title">
          <span
            className={`bai-gql-devtools__badge bai-gql-devtools__badge--${entry.source.toLowerCase()}`}
          >
            {entry.source}
          </span>
          {isTyped && <span className="bai-gql-devtools__muted">{type}</span>}
          <span className="bai-gql-devtools__entry-label">
            {isTyped ? rest.join(" ") : entry.label}
          </span>
          <span className="bai-gql-devtools__muted">#{entry.id}</span>
        </span>
        <button
          type="button"
          className="bai-gql-devtools__button"
          disabled={isRunning}
          onClick={() => onOpen(entry)}
        >
          Open in editor
        </button>
      </div>
      <span
        className="bai-gql-devtools__muted"
        data-testid="gql-devtools-detail-summary"
      >
        <span
          className={
            tone
              ? `bai-gql-devtools__status bai-gql-devtools__status--${tone}`
              : "bai-gql-devtools__status"
          }
          data-tone={tone}
        >
          {statusText(entry)}
        </span>
        {[
          entry.duration !== undefined && `${entry.duration} ms`,
          entry.size !== undefined && formatSize(entry.size),
          new Date(entry.time).toLocaleTimeString(),
        ]
          .filter(Boolean)
          .map((part) => ` · ${part}`)}
      </span>
      <div className="bai-gql-devtools__tabs" role="tablist">
        {DETAIL_TABS.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            className="bai-gql-devtools__tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="bai-gql-devtools__tabpanel">
        {tab === "Request" && (
          <>
            <SectionBar
              title="Query"
              text={entry.query}
              testId="gql-devtools-copy-query"
            >
              <CopyButton
                label="Copy with variables"
                text={requestBodyText(entry)}
                testId="gql-devtools-copy-request"
              />
            </SectionBar>
            <Viewer
              key={`query-${entry.id}`}
              language="graphql"
              value={entry.query}
              testId="gql-devtools-detail-query"
            />
            <SectionBar
              title="Variables"
              text={entry.variables}
              testId="gql-devtools-copy-variables"
            />
            <Viewer
              key={`variables-${entry.id}`}
              language="json"
              value={entry.variables}
              isSmall
              testId="gql-devtools-detail-variables"
            />
          </>
        )}
        {tab === "Response" && (
          <>
            <SectionBar
              title="Body"
              text={response.text}
              testId="gql-devtools-copy-response"
            />
            <Viewer
              key={`response-${entry.id}-${response.language}`}
              language={response.language}
              value={response.text}
              testId="gql-devtools-detail-response"
            />
          </>
        )}
        {tab === "Headers" && (
          <>
            <SectionBar
              title="Headers"
              text={[
                headersText("Request", entry.requestHeaders),
                headersText("Response", entry.responseHeaders),
              ].join("\n\n")}
              testId="gql-devtools-copy-headers"
            />
            <div className="bai-gql-devtools__headers">
              <table data-testid="gql-devtools-detail-headers">
                <tbody>
                  <HeaderRows title="Request" list={entry.requestHeaders} />
                  <HeaderRows title="Response" list={entry.responseHeaders} />
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface PanelProps {
  isOpen: boolean;
  width: number | null;
  onClose: () => void;
}

const Panel = ({ isOpen, width, onClose }: PanelProps) => {
  "use memo";
  const dragRef = useRef<{ x: number; width: number } | null>(null);
  const [query, setQuery] = useState("");
  const [variables, setVariables] = useState("");
  const [result, setResult] = useState("");
  const [allowMutations, setAllowMutations] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const entries = useSyncExternalStore(subscribe, getEntries);
  const isPreserved = useSyncExternalStore(subscribe, getIsPreserved);
  const [filter, setFilter] = useState<"All" | Source>("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tab, setTab] = useState<"query" | "detail" | "schema">("query");
  const [schemaText, setSchemaText] = useState<string | null>(null);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const queryEditorRef = useRef<HTMLDivElement>(null);
  const schemaEditorRef = useRef<HTMLDivElement>(null);
  // Set while run() waits for the schema, before `isRunning` can be.
  const isCheckingSchemaRef = useRef(false);
  // The query whose schema errors were last reported: running it again sends it.
  const reportedQueryRef = useRef<string | null>(null);

  useEffect(() => {
    if (tab !== "detail") {
      textboxOf(
        (tab === "schema" ? schemaEditorRef : queryEditorRef).current,
      )?.focus();
    }
  }, [tab]);

  const showSchemaError = (error: unknown) =>
    setSchemaError(
      `Schema not loaded: ${(error as Error).message} (reopen the panel to retry)`,
    );

  useEffect(() => {
    if (!isOpen) return;
    dragRef.current = null;
    setSchemaError(null);
    void loadSchema().catch(showSchemaError);
  }, [isOpen]);

  const openSchema = () => {
    setTab("schema");
    if (tab === "schema" || schemaText !== null) return;
    void loadSchema()
      .then((schema) => {
        setSchemaText(printSchema(schema));
      })
      .catch((error: unknown) => {
        setTab("query");
        showSchemaError(error);
      });
  };

  const fillEditors = (nextQuery: string, nextVariables: string) => {
    setTab("query");
    setQuery(nextQuery);
    setVariables(nextVariables);
  };

  const openInEditor = (entry: LogEntry) => {
    if (isRunning) return;
    fillEditors(entry.query, entry.variables);
    setResult(printJson(entry.response));
  };

  const startNew = () => {
    fillEditors("", "");
    setResult("");
  };

  // The store keeps newest first; the list shows oldest first, like the Network tab.
  const visibleEntries = entries
    .filter(
      (entry) =>
        (filter === "All" || entry.source === filter) &&
        entry.label.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .reverse();
  const lastVisibleId = visibleEntries.at(-1)?.id;
  const listRef = useRef<HTMLUListElement>(null);
  const isAtBottomRef = useRef(true);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list && isAtBottomRef.current) list.scrollTop = list.scrollHeight;
  }, [lastVisibleId, isOpen]);
  const selected = entries.find((entry) => entry.id === selectedId);

  const run = async () => {
    if (isRunning || isCheckingSchemaRef.current) return;
    const time = Date.now();
    const startedAt = performance.now();
    const sentQuery = query;
    const sentVariables = variables;
    const record = (
      state: LogEntry["state"],
      label: string,
      text: string,
      details: Partial<NewEntry> = {},
    ) => {
      setResult(text);
      setSelectedId(
        addEntry({
          source: "Panel",
          label,
          time,
          state,
          query: sentQuery,
          variables: sentVariables,
          requestHeaders: [],
          responseHeaders: [],
          response: text,
          ...details,
        }),
      );
    };
    let ast: DocumentNode;
    try {
      ast = parse(sentQuery);
    } catch (error) {
      record(
        "not sent",
        "syntax error",
        `Not sent: ${(error as GraphQLError).message}`,
      );
      return;
    }
    const operations = ast.definitions.filter(
      (definition) => definition.kind === Kind.OPERATION_DEFINITION,
    );
    if (operations.length !== 1) {
      record(
        "not sent",
        `${operations.length} operations`,
        `Not sent: expected exactly one operation, found ${operations.length}.`,
      );
      return;
    }
    const label = operationLabel(operations[0]);
    // The checkout's schema can differ from the manager's, so schema errors
    // hold a query back once only.
    if (reportedQueryRef.current !== sentQuery) {
      isCheckingSchemaRef.current = true;
      const schema = await loadSchema()
        .catch(() => null)
        .finally(() => {
          isCheckingSchemaRef.current = false;
        });
      const errors = schema ? schemaErrors(sentQuery, schema) : [];
      if (errors.length > 0) {
        reportedQueryRef.current = sentQuery;
        record(
          "not sent",
          label,
          `Not sent: the query does not match the schema. Run again to send it anyway.\n${errors.join("\n")}`,
        );
        return;
      }
    }
    if (operations[0].operation === "subscription") {
      record("not sent", label, "Not sent: subscriptions are not supported.");
      return;
    }
    if (operations[0].operation === "mutation" && !allowMutations) {
      record(
        "not sent",
        label,
        'Not sent: turn on "Allow mutations" to run a mutation.',
      );
      return;
    }
    let parsedVariables: unknown;
    try {
      parsedVariables = sentVariables.trim() ? JSON.parse(sentVariables) : {};
    } catch (error) {
      record(
        "not sent",
        label,
        `Not sent: invalid variables JSON. ${(error as Error).message}`,
      );
      return;
    }
    if (
      typeof parsedVariables !== "object" ||
      parsedVariables === null ||
      Array.isArray(parsedVariables)
    ) {
      record("not sent", label, "Not sent: variables must be a JSON object.");
      return;
    }
    const client = globalThis.backendaiclient;
    if (!client?.ready) {
      record("not sent", label, "Not sent: log in to the WebUI first.");
      return;
    }
    const isCompatibleWith = (version: string) =>
      client.isManagerVersionCompatibleWith?.(version) ?? true;
    let transformedQuery: string;
    try {
      transformedQuery = manipulateGraphQLQueryWithClientDirectives(
        sentQuery,
        parsedVariables,
        (version) =>
          Array.isArray(version)
            ? version.some((item) => !isCompatibleWith(item))
            : !isCompatibleWith(version),
      );
    } catch (error) {
      record(
        "not sent",
        label,
        `Not sent: could not apply client directives. ${(error as Error).message}`,
      );
      return;
    }
    setIsRunning(true);
    try {
      const request = client.newSignedRequest("POST", "/admin/gql", {
        query: transformedQuery,
        // The directives read plain values; the body keeps big integers as written.
        variables: sentVariables.trim()
          ? (parseJson(sentVariables) ?? parsedVariables)
          : parsedVariables,
      });
      const response = await panelFetch(request.uri, {
        ...request,
        ...(client._config.connectionMode === "SESSION" && {
          credentials: "include",
          mode: "cors",
        }),
        signal: AbortSignal.timeout(client.requestTimeout),
      });
      const text = await response.text();
      const printed = printJson(text);
      const hasErrors = hasGraphQLErrors(text);
      const details: Partial<NewEntry> = {
        hasGraphQLErrors: hasErrors,
        status: response.status,
        duration: Math.round(performance.now() - startedAt),
        size: new TextEncoder().encode(text).length,
        requestHeaders: [...new Headers(request.headers).entries()],
        responseHeaders: [...response.headers.entries()],
      };
      record(
        !response.ok || hasErrors ? "error" : "ok",
        label,
        response.ok
          ? printed
          : `HTTP ${response.status} ${response.statusText}\n${printed}`.trimEnd(),
        details,
      );
    } catch (error) {
      const detail =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : typeof error === "string"
            ? error
            : "unknown error";
      record("error", label, `Request failed: ${detail}`, {
        duration: Math.round(performance.now() - startedAt),
      });
    }
    setIsRunning(false);
  };

  if (!isOpen) return null;

  return (
    <aside
      className="bai-gql-devtools"
      aria-label="GraphQL devtools"
      data-testid="gql-devtools"
      style={{ width: width ?? undefined }}
      onKeyDownCapture={(event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          event.stopPropagation();
          if (tab === "query" && !event.repeat) void run();
        }
      }}
    >
      <div
        className="bai-gql-devtools__resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panel"
        data-testid="gql-devtools-resize"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          const panel = event.currentTarget.parentElement!;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current = {
            x: event.clientX,
            width: panel.getBoundingClientRect().width,
          };
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (drag) {
            flushSync(() => setPanelWidth(drag.width + drag.x - event.clientX));
          }
        }}
        onLostPointerCapture={(event) => {
          dragRef.current = null;
          if (width !== null) {
            const panel = event.currentTarget.parentElement!;
            setPanelWidth(panel.getBoundingClientRect().width);
          }
        }}
        onDoubleClick={() => setPanelWidth(null)}
      />
      <div className="bai-gql-devtools__header">
        <span className="bai-gql-devtools__title">GraphQL</span>
        <button
          type="button"
          className="bai-gql-devtools__button"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      {schemaError && (
        <span role="alert" className="bai-gql-devtools__label">
          {schemaError}
        </span>
      )}
      <div className="bai-gql-devtools__body">
        <div className="bai-gql-devtools__history">
          <div className="bai-gql-devtools__toolbar">
            <span className="bai-gql-devtools__label">Log</span>
            <span className="bai-gql-devtools__actions">
              <label className="bai-gql-devtools__switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={isPreserved}
                  data-testid="gql-devtools-preserve-log"
                  onChange={(event) => setIsPreserved(event.target.checked)}
                />
                Preserve log
              </label>
              <button
                type="button"
                className="bai-gql-devtools__button"
                onClick={() => {
                  clearEntries();
                  setSelectedId(null);
                }}
              >
                Clear
              </button>
            </span>
          </div>
          <div
            className="bai-gql-devtools__filter"
            role="group"
            aria-label="Source"
          >
            {(["All", "App", "Panel"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className="bai-gql-devtools__button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="bai-gql-devtools__search"
            placeholder="Search operation"
            aria-label="Search operation"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <ul
            ref={listRef}
            className="bai-gql-devtools__history-list"
            data-testid="gql-devtools-history"
            onScroll={(event) => {
              const list = event.currentTarget;
              isAtBottomRef.current =
                list.scrollHeight - list.scrollTop - list.clientHeight < 8;
            }}
          >
            {visibleEntries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className="bai-gql-devtools__entry"
                  title={`${entry.label} (double-click to open in the editor)`}
                  aria-current={entry.id === selectedId}
                  onClick={() => {
                    setSelectedId(entry.id);
                    setTab("detail");
                  }}
                  onDoubleClick={() => openInEditor(entry)}
                >
                  <span className="bai-gql-devtools__entry-title">
                    <span
                      className={`bai-gql-devtools__badge bai-gql-devtools__badge--${entry.source.toLowerCase()}`}
                    >
                      {entry.source}
                    </span>
                    <span className="bai-gql-devtools__entry-label">
                      {entry.label}
                    </span>
                    <span>#{entry.id}</span>
                  </span>
                  <span>{summary(entry)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="bai-gql-devtools__main">
          <div className="bai-gql-devtools__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className="bai-gql-devtools__tab"
              aria-selected={tab === "query"}
              onClick={() => setTab("query")}
            >
              Query
            </button>
            <button
              type="button"
              role="tab"
              className="bai-gql-devtools__tab"
              aria-selected={tab === "detail"}
              onClick={() => setTab("detail")}
            >
              Detail
            </button>
            <button
              type="button"
              role="tab"
              className="bai-gql-devtools__tab"
              aria-selected={tab === "schema"}
              onClick={openSchema}
            >
              Schema
            </button>
          </div>
          <div
            role="tabpanel"
            className={
              tab === "query"
                ? "bai-gql-devtools__tabpanel"
                : "bai-gql-devtools__tabpanel bai-gql-devtools__tabpanel--hidden"
            }
          >
            <div className="bai-gql-devtools__toolbar">
              <span className="bai-gql-devtools__label">Query</span>
              <button
                type="button"
                className="bai-gql-devtools__button"
                disabled={isRunning}
                onClick={startNew}
              >
                New
              </button>
            </div>
            <Editor
              kind="query"
              value={query}
              editorRef={queryEditorRef}
              onChange={setQuery}
            />
            <span className="bai-gql-devtools__label">Variables</span>
            <Editor
              kind="variables"
              value={variables}
              onChange={setVariables}
            />
            <div className="bai-gql-devtools__toolbar">
              <button
                type="button"
                className="bai-gql-devtools__button"
                disabled={isRunning}
                onClick={() => void run()}
              >
                Run
              </button>
              <label className="bai-gql-devtools__switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={allowMutations}
                  onChange={(event) => setAllowMutations(event.target.checked)}
                />
                Allow mutations
              </label>
            </div>
            <span className="bai-gql-devtools__label">Result</span>
            <Editor kind="result" value={result} />
          </div>
          {tab === "detail" && (
            <div role="tabpanel" className="bai-gql-devtools__tabpanel">
              {selected ? (
                <EntryDetail
                  entry={selected}
                  isRunning={isRunning}
                  onOpen={openInEditor}
                />
              ) : (
                <span className="bai-gql-devtools__label">
                  Select a log row to see its request and response.
                </span>
              )}
            </div>
          )}
          {(tab === "schema" || schemaText !== null) && (
            <div
              role="tabpanel"
              className={
                tab === "schema"
                  ? "bai-gql-devtools__tabpanel"
                  : "bai-gql-devtools__tabpanel bai-gql-devtools__tabpanel--hidden"
              }
            >
              {schemaText === null ? (
                <span className="bai-gql-devtools__label">Loading schema…</span>
              ) : (
                <Editor
                  kind="schema"
                  value={schemaText}
                  editorRef={schemaEditorRef}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

let mounted: { root: Root; container: HTMLElement } | undefined;
let isOpen = false;
let focusedBeforeOpen: Element | null = null;
let panelWidth: number | null = null;

function setPanelWidth(width: number | null) {
  panelWidth = width;
  mounted?.root.render(
    <Panel isOpen={isOpen} width={width} onClose={togglePanel} />,
  );
}

export function togglePanel() {
  if (!mounted) {
    const container = document.createElement("div");
    container.id = "bai-graphql-devtools-root";
    mounted = { root: createRoot(container), container };
    document.body.append(container);
  }
  const { root, container } = mounted;
  isOpen = !isOpen;
  const panel = (
    <Panel isOpen={isOpen} width={panelWidth} onClose={togglePanel} />
  );
  if (isOpen) {
    focusedBeforeOpen = document.activeElement;
    root.render(panel);
    return;
  }
  const active = document.activeElement;
  const shouldRestoreFocus =
    !active || active === document.body || container.contains(active);
  if (
    shouldRestoreFocus &&
    focusedBeforeOpen instanceof HTMLElement &&
    focusedBeforeOpen.isConnected
  ) {
    focusedBeforeOpen.focus();
  }
  root.render(panel);
}
