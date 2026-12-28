// 仕様: SCR-contact
// 設計: ARC-api, ARC-guards
import {
  BOT_CHECK_LEVEL,
  CONTACT_FIELDS,
  type ContactErrors,
  type ContactValues,
} from "@/domain/contact";

const ENDPOINT = "/api/contact";

export type SendResult =
  | { type: "sent"; stored: boolean }
  | { type: "failed"; message: string; errors?: ContactErrors }
  /** 送ったかもしれないが、届いたか分からない */
  | { type: "unknown"; message: string };

const KEPT = "入力した内容は、消さずに残しています。";

/** 断られた番号ごとの、見せる文。422（日本語のない問い合わせ）は理由を出さない。429 は Vercel の回数の制限が返す */
const MESSAGES: Record<number, string> = {
  400: "入力を見直してから、もう一度送ってください。",
  403: `自動送信と見分けがつかず、受け付けられませんでした。${KEPT}少し待ってから、もう一度お試しください。`,
  422: KEPT,
  429: `短い間に何度も送られたので、いったん止めています。${KEPT}10分ほど待ってから、もう一度お試しください。`,
};
/** 書けたあとで返事だけ失敗することもあるので、送れなかったとは言い切らない */
const SERVER_ERROR = `サーバーから、いつもと違う返事が来ました。${KEPT}少し待ってから、もう一度お試しください。`;
const NOT_SENT = `送る準備ができず、まだ送れていません。${KEPT}つながっているのを確かめて、もう一度お試しください。それでも送れなければ、広告を止める拡張機能を切ると送れることがあります。`;
const NETWORK_ERROR = `返事が来る前に、通信が止まりました。${KEPT}つながっているのを確かめて、もう一度お試しください。`;
const TIMEOUT_ERROR = `待っても返事が来なかったので、いったん止めました。${KEPT}つながっているのを確かめて、もう一度お試しください。`;

/** 送り終わるのを待つ上限（ミリ秒）。サーバーが止まるまでの時間（route.ts の maxDuration）より長くした */
export const TIMEOUT = 20_000;

/**
 * BotID が差し込むスクリプト。判定の途中で2つ目を読むこともあるので、置き場所で見分ける。
 * 置き場所は `botid` の中の決めごとで、公開された値ではない。版を上げて変わったら、テストで落ちる
 */
const BOT_SCRIPT = 'script[src^="/149e9513-01fa-4fb0-aad4-566afd725d1b/"]';

/** 本当に送り始めた通信の、打ち切りの印 */
const started = new WeakSet<AbortSignal>();

/**
 * 送り始めたことが分かるように、`fetch` を包む。BotID は、判定が済むと、差し替える前の `fetch` で送る。
 * BotID より先に包んでおくと、判定の途中で止まったのか、送ったあとなのかを見分けられる
 */
function watchFetch() {
  const original = globalThis.fetch;
  globalThis.fetch = (input, init) => {
    if (init?.signal) started.add(init.signal);
    return original(input, init);
  };
}

let botCheck: Promise<void> | undefined;

/**
 * ボットの判定を、送るときに初めて用意する。ほかのページを重くしないため。
 * 用意したあとは、`fetch` で送るときに判定の印が付く
 */
function prepareBotCheck(): Promise<void> {
  botCheck ??= import("botid/client/core")
    .then(({ initBotId }) => {
      watchFetch();
      initBotId({
        protect: [
          {
            path: ENDPOINT,
            method: "POST",
            advancedOptions: { checkLevel: BOT_CHECK_LEVEL },
          },
        ],
      });
    })
    .catch((error) => {
      // 次に送るときに、読み込みからやり直す
      botCheck = undefined;
      throw error;
    });
  return botCheck;
}

/** 返ってきた中身から、知っている項目の理由だけを取り出す */
function readErrors(body: unknown): ContactErrors {
  const source: Record<string, unknown> =
    typeof body === "object" && body !== null && "errors" in body
      ? { ...(body.errors ?? {}) }
      : {};
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const error = source[field];
    if (typeof error === "string") errors[field] = error;
  }
  return errors;
}

/** 問い合わせを送る。投げずに、結果をいつも返す */
export async function sendContact(
  values: ContactValues & Record<string, string>,
): Promise<SendResult> {
  // 判定の用意で止まると fetch の打ち切りだけでは抜けられないので、全体を時間で打ち切る
  const signal = AbortSignal.timeout(TIMEOUT);
  const timeout = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    });
  });
  const post = async () => {
    await prepareBotCheck();
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      signal,
    });
  };
  try {
    const response = await Promise.race([post(), timeout]);
    const body: unknown = await response.json().catch(() => null);
    if (response.ok) {
      const stored =
        typeof body === "object" && body !== null && "stored" in body
          ? body.stored
          : undefined;
      // 会社の通信フィルターなどが 200 で別の中身を返すことがある。知っている返事のときだけ、送れたとみなす
      if (typeof stored === "boolean") return { type: "sent", stored };
      return { type: "unknown", message: SERVER_ERROR };
    }
    const message = MESSAGES[response.status];
    if (!message) return { type: "unknown", message: SERVER_ERROR };
    return {
      type: "failed",
      message,
      ...(response.status === 400 && { errors: readErrors(body) }),
    };
  } catch {
    // 読み込みに失敗したスクリプトが残っていると、BotID は読み込めたと思って待ち続ける。
    // 使い終わったものが先に並んでいることもあるので、全部外す
    for (const script of document.querySelectorAll(BOT_SCRIPT)) script.remove();
    if (!started.has(signal)) return { type: "failed", message: NOT_SENT };
    return {
      type: "unknown",
      message: signal.aborted ? TIMEOUT_ERROR : NETWORK_ERROR,
    };
  }
}
