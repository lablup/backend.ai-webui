/**
 * The question panel of `website.assistant`. The page holds the panel and the
 * address of an API; everything about the model, its key and its limits belongs
 * to the server behind that address (ADR 0072).
 */
import type { AssistantConfig, ResolvedDocConfig } from "./config.js";
import { escapeHtml } from "./markdown-extensions.js";

export const ASSISTANT_ENDPOINT_ENV = "DOCS_ASSISTANT_ENDPOINT";

export interface ResolvedAssistant {
  endpoint: string;
  timeoutSeconds: number;
}

const KEYS = ["endpoint", "timeoutSeconds"];
/** Names of settings, and starts of values, that look like a secret. */
const SECRET_NAME = /key|token|secret|passw|auth|credential|bearer|header/i;
const SECRET_VALUE =
  /(?:^|[^A-Za-z0-9])(?:[spr]k[-_]|gh[a-z]_|github_pat_|glpat-|xox[a-z]-|AKIA|AIza|eyJ)[-_A-Za-z0-9]{12,}/;

/**
 * Undefined when no endpoint is set. Throws on anything that must not be in a
 * public file; the message never repeats the value.
 */
export function resolveAssistant(
  config: Pick<ResolvedDocConfig, "website">,
  env: NodeJS.ProcessEnv = process.env,
): ResolvedAssistant | undefined {
  const settings = (config.website?.assistant ?? {}) as Record<string, unknown>;
  if (typeof settings !== "object" || Array.isArray(settings)) {
    throw new Error("website.assistant: expected a map");
  }
  for (const [key, value] of Object.entries(settings)) {
    if (KEYS.includes(key)) continue;
    throw new Error(
      SECRET_NAME.test(key) ||
        (typeof value === "string" && SECRET_VALUE.test(value))
        ? `website.assistant.${key}: a secret must not be here, because everyone can read the built files. Keep it on the server behind the endpoint.`
        : `website.assistant: unknown key "${key}", expected one of ${KEYS.join(", ")}`,
    );
  }
  // A deployment can set the address, or switch the panel off with an empty one.
  const fromEnv = env[ASSISTANT_ENDPOINT_ENV];
  const where =
    fromEnv === undefined
      ? "website.assistant.endpoint"
      : ASSISTANT_ENDPOINT_ENV;
  const raw = fromEnv ?? settings.endpoint;
  if (raw === undefined || raw === null || raw === "") return undefined;
  if (typeof raw !== "string") throw new Error(`${where}: expected an address`);
  const endpoint = raw.trim();
  if (!endpoint) return undefined;

  const samePlace = /^\/(?![/\\])/.test(endpoint);
  let url: URL;
  try {
    url = new URL(endpoint, samePlace ? "https://site.invalid" : undefined);
  } catch {
    throw new Error(
      `${where}: expected an https:// address, or a path on the same server that starts with "/"`,
    );
  }
  const isLoopback = /^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLoopback)) {
    throw new Error(
      `${where}: must be an https:// address, because it receives what readers write`,
    );
  }
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    // A host name is public anyway, and may start like a key.
    SECRET_VALUE.test(url.pathname)
  ) {
    throw new Error(
      `${where}: must not hold a user name, a "?" part, a "#" part or anything that looks like a key, because everyone can read the built files. Keep secrets on the server behind the endpoint.`,
    );
  }

  const timeoutSeconds = settings.timeoutSeconds ?? 60;
  if (
    typeof timeoutSeconds !== "number" ||
    !(timeoutSeconds >= 5 && timeoutSeconds <= 600)
  ) {
    throw new Error(
      "website.assistant.timeoutSeconds: expected a number from 5 to 600",
    );
  }
  return {
    endpoint: samePlace ? url.pathname : url.href,
    timeoutSeconds,
  };
}

/** `config` with the address of this deployment in place, or without the panel. */
export function withResolvedAssistant(
  config: ResolvedDocConfig,
): ResolvedDocConfig {
  const assistant: AssistantConfig | undefined = resolveAssistant(config);
  if (!assistant && !config.website?.assistant) return config;
  return { ...config, website: { ...config.website, assistant } };
}

const LABELS = {
  en: {
    open: "Ask AI",
    title: "Ask about this manual",
    intro:
      "Ask in your own words. The answer comes with links to the pages it is based on.",
    mistakes:
      "Answers are written by AI and can be wrong. Check them against the linked pages.",
    sentTo:
      "Your question, the address of this page and its language are sent to {host}. Do not enter passwords or personal data.",
    thisSite: "this site's server",
    input: "Your question",
    placeholder: "Type your question",
    send: "Send",
    stop: "Stop",
    close: "Close",
    clear: "Clear",
    you: "Question",
    answer: "AI answer",
    waiting: "Waiting for the answer…",
    done: "The answer is complete.",
    sources: "Sources",
    retry: "Try again",
    stopped: "You stopped this answer.",
    failed: "The answer could not be loaded. Try again in a moment.",
    busy: "Too many questions are being asked right now. Try again in a moment.",
    timeout: "The answer took too long.",
    empty:
      "There was no answer to this question. Try other words, or use the search.",
    cutOff: "The connection ended before the answer was complete.",
    tooLong:
      "The answer is too long, so only its beginning is shown. Ask a narrower question.",
    newTab: "opens in a new tab",
  },
  ko: {
    open: "AI에게 묻기",
    title: "매뉴얼에 대해 묻기",
    intro:
      "궁금한 것을 편하게 적어 주세요. 답과 함께 근거가 된 페이지의 링크를 보여 드립니다.",
    mistakes:
      "답변은 AI가 작성하며 틀릴 수 있습니다. 링크된 페이지에서 확인하세요.",
    sentTo:
      "질문과 이 페이지의 주소, 언어를 보냅니다. 받는 곳: {host}. 비밀번호나 개인정보는 입력하지 마세요.",
    thisSite: "이 사이트의 서버",
    input: "질문",
    placeholder: "질문을 입력하세요",
    send: "보내기",
    stop: "중지",
    close: "닫기",
    clear: "지우기",
    you: "질문",
    answer: "AI 답변",
    waiting: "답변을 기다리는 중…",
    done: "답변이 완료되었습니다.",
    sources: "출처",
    retry: "다시 시도",
    stopped: "답변을 중지했습니다.",
    failed: "답변을 불러오지 못했습니다. 잠시 후 다시 시도하세요.",
    busy: "지금 질문이 많습니다. 잠시 후 다시 시도하세요.",
    timeout: "답변이 너무 오래 걸려 중단했습니다.",
    empty:
      "이 질문에 대한 답변이 없습니다. 다른 말로 묻거나 검색을 이용하세요.",
    cutOff: "답변이 끝나기 전에 연결이 끊어졌습니다.",
    tooLong:
      "답변이 너무 길어 앞부분만 표시합니다. 질문의 범위를 좁혀 다시 입력하세요.",
    newTab: "새 탭에서 열림",
  },
  ja: {
    open: "AI に質問",
    title: "マニュアルについて質問",
    intro:
      "知りたいことを自由に入力してください。回答とともに、根拠となるページへのリンクを表示します。",
    mistakes:
      "回答は AI が作成するため、誤りを含むことがあります。リンク先のページで確認してください。",
    sentTo:
      "質問、このページのアドレスと言語が {host} に送信されます。パスワードや個人情報は入力しないでください。",
    thisSite: "このサイトのサーバー",
    input: "質問",
    placeholder: "質問を入力",
    send: "送信",
    stop: "停止",
    close: "閉じる",
    clear: "消去",
    you: "質問",
    answer: "AI の回答",
    waiting: "回答を待っています…",
    done: "回答が完了しました。",
    sources: "出典",
    retry: "再試行",
    stopped: "回答を停止しました。",
    failed:
      "回答を読み込めませんでした。しばらくしてからもう一度お試しください。",
    busy: "現在、質問が集中しています。しばらくしてからもう一度お試しください。",
    timeout: "回答に時間がかかりすぎたため中断しました。",
    empty:
      "この質問への回答がありません。別の言葉で質問するか、検索をご利用ください。",
    cutOff: "回答が完了する前に接続が切れました。",
    tooLong:
      "回答が長すぎるため、最初の部分だけを表示しています。質問の範囲を絞って入力してください。",
    newTab: "新しいタブで開く",
  },
  th: {
    open: "ถาม AI",
    title: "ถามเกี่ยวกับคู่มือนี้",
    intro: "ถามด้วยคำของคุณเอง คำตอบจะมาพร้อมลิงก์ไปยังหน้าที่ใช้อ้างอิง",
    mistakes: "คำตอบเขียนโดย AI และอาจผิดพลาดได้ โปรดตรวจสอบกับหน้าที่ลิงก์ไว้",
    sentTo:
      "คำถาม ที่อยู่ของหน้านี้ และภาษาจะถูกส่งไปยัง {host} อย่ากรอกรหัสผ่านหรือข้อมูลส่วนบุคคล",
    thisSite: "เซิร์ฟเวอร์ของเว็บไซต์นี้",
    input: "คำถามของคุณ",
    placeholder: "พิมพ์คำถาม",
    send: "ส่ง",
    stop: "หยุด",
    close: "ปิด",
    clear: "ล้าง",
    you: "คำถาม",
    answer: "คำตอบจาก AI",
    waiting: "กำลังรอคำตอบ…",
    done: "คำตอบเสร็จสมบูรณ์แล้ว",
    sources: "แหล่งอ้างอิง",
    retry: "ลองอีกครั้ง",
    stopped: "คุณหยุดคำตอบนี้แล้ว",
    failed: "โหลดคำตอบไม่สำเร็จ โปรดลองอีกครั้งในอีกสักครู่",
    busy: "ขณะนี้มีคำถามจำนวนมาก โปรดลองอีกครั้งในอีกสักครู่",
    timeout: "คำตอบใช้เวลานานเกินไป",
    empty: "ไม่มีคำตอบสำหรับคำถามนี้ ลองใช้คำอื่นหรือใช้การค้นหา",
    cutOff: "การเชื่อมต่อสิ้นสุดก่อนที่คำตอบจะเสร็จสมบูรณ์",
    tooLong: "คำตอบยาวเกินไปจึงแสดงเฉพาะส่วนต้น โปรดถามให้แคบลง",
    newTab: "เปิดในแท็บใหม่",
  },
} satisfies Record<string, Record<string, string>>;

const labelsOf = (lang: string): (typeof LABELS)["en"] =>
  (LABELS as Record<string, (typeof LABELS)["en"]>)[lang] ?? LABELS.en;

const SPARK = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

/** Header button; `assistant.js` shows it, so a page without scripts has no dead button. */
export function buildAssistantButton(
  config: ResolvedDocConfig,
  lang: string,
): string {
  if (!config.website?.assistant?.endpoint) return "";
  const t = labelsOf(lang);
  return `
  <button class="assistant-open" type="button" data-assistant-open aria-expanded="false" aria-keyshortcuts="Meta+I Control+I" hidden>${SPARK}<span class="assistant-open__label">${escapeHtml(t.open)}</span></button>`;
}

export function buildAssistantPanel(
  config: ResolvedDocConfig,
  lang: string,
): string {
  const assistant = config.website?.assistant;
  if (!assistant?.endpoint) return "";
  const t = labelsOf(lang);
  const e = escapeHtml;
  return `
<aside class="assistant" data-assistant data-endpoint="${e(assistant.endpoint)}" data-timeout="${assistant.timeoutSeconds ?? 60}" data-strings="${e(JSON.stringify(t))}" aria-label="${e(t.title)}" tabindex="-1" hidden>
  <div class="assistant__head">
    ${SPARK}<h2 class="assistant__title">${e(t.title)}</h2>
    <button class="assistant__clear" type="button" data-assistant-clear hidden>${e(t.clear)}</button>
    <button class="bai-iconbtn" type="button" data-assistant-close aria-label="${e(t.close)}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
  </div>
  <div class="assistant__log" data-assistant-log tabindex="-1">
    <p class="assistant__intro">${e(t.intro)}</p>
  </div>
  <p class="sr-only" role="status" data-assistant-status></p>
  <form class="assistant__form" data-assistant-form>
    <label class="sr-only" for="assistant-question">${e(t.input)}</label>
    <div class="assistant__field">
      <textarea id="assistant-question" rows="2" maxlength="2000" placeholder="${e(t.placeholder)}" autocomplete="off" aria-describedby="assistant-notes"></textarea>
      <button class="assistant__send" type="submit" data-assistant-send>${e(t.send)}</button>
    </div>
    <div class="assistant__notes" id="assistant-notes">
      <p>${e(t.mistakes)}</p>
      <p data-assistant-host>${e(t.sentTo)}</p>
    </div>
  </form>
</aside>`;
}
