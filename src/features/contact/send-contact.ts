// 仕様: SCR-contact
// 設計: ARC-api, ARC-guards
import {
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
/** ボットの判定が答えを返さずに止まったときも、ここに来る。そのときは拡張機能が原因のことがある */
const TIMEOUT_ERROR = `待っても返事が来なかったので、いったん止めました。${KEPT}つながっているのを確かめて、もう一度お試しください。それでも同じなら、広告を止める拡張機能を切ると送れることがあります。`;

/** 送り終わるのを待つ上限（ミリ秒）。サーバーが microCMS に書く時間より、十分に長くした */
const TIMEOUT = 20_000;

/** BotID が差し込むスクリプトの住所の終わり */
const BOT_SCRIPT = 'script[src*="/a-4-a/c.js"]';

let botCheck: Promise<void> | undefined;

/**
 * ボットの判定を、送るときに初めて用意する。ほかのページを重くしないため。
 * 用意したあとは、`fetch` で送るときに判定の印が付く
 */
function prepareBotCheck(): Promise<void> {
  botCheck ??= import("botid/client/core")
    .then(({ initBotId }) =>
      initBotId({
        protect: [
          {
            path: ENDPOINT,
            method: "POST",
            advancedOptions: { checkLevel: "basic" },
          },
        ],
      }),
    )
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
  let prepared = false;
  const post = async () => {
    await prepareBotCheck();
    prepared = true;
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
  } catch (error) {
    // 読み込みに失敗したスクリプトが残っていると、BotID は読み込めたと思って待ち続ける
    document.querySelector(BOT_SCRIPT)?.remove();
    // 判定のスクリプトが止められたとき、BotID は Error ではなく Event を投げる。本文はまだ送っていない
    if (!prepared || error instanceof Event)
      return { type: "failed", message: NOT_SENT };
    return {
      type: "unknown",
      message: signal.aborted ? TIMEOUT_ERROR : NETWORK_ERROR,
    };
  }
}
