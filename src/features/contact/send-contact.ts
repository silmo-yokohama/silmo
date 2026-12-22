// 仕様: SCR-contact
import { CONTACT_FIELDS, type ContactErrors, type ContactValues } from '@/domain/contact';
import { toHref } from '@/domain/files';

const ENDPOINT = toHref('/api/contact');

export type SendResult =
  | { type: 'sent'; stored: boolean }
  | { type: 'failed'; message: string; errors?: ContactErrors };

const KEPT = '入力した内容は、消さずに残しています。';

/** 断られた番号ごとの、見せる文。429 は Vercel の回数の制限が返す */
const MESSAGES: Record<number, string> = {
  400: '入力を見直してから、もう一度送ってください。',
  403: `自動送信と見分けがつかず、受け付けられませんでした。${KEPT}少し待ってから、もう一度お試しください。`,
  429: `短い間に何度も送られたので、いったん止めています。${KEPT}10分ほど待ってから、もう一度お試しください。`,
};
const SERVER_ERROR = `サーバー側の問題で、送れませんでした。${KEPT}少し待ってから、もう一度お試しください。`;
const NETWORK_ERROR = `通信が途中で切れて、届いたか確かめられませんでした。${KEPT}つながっているのを確かめて、もう一度お試しください。`;

let botCheck: Promise<void> | undefined;

/**
 * ボットの判定を、送るときに初めて用意する。ほかのページを重くしないため。
 * 用意したあとは、`fetch` で送るときに判定の印が付く
 */
function prepareBotCheck(): Promise<void> {
  botCheck ??= import('botid/client/core')
    .then(({ initBotId }) =>
      initBotId({
        protect: [{ path: ENDPOINT, method: 'POST', advancedOptions: { checkLevel: 'basic' } }],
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
    typeof body === 'object' && body !== null && 'errors' in body ? { ...(body.errors ?? {}) } : {};
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const error = source[field];
    if (typeof error === 'string') errors[field] = error;
  }
  return errors;
}

/** 問い合わせを送る。投げずに、結果をいつも返す */
export async function sendContact(
  values: ContactValues & Record<string, string>,
): Promise<SendResult> {
  try {
    await prepareBotCheck();
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const body: unknown = await response.json().catch(() => null);
    if (response.ok) {
      // 「残していない」と返ったときだけ、届いていないと伝える
      const trial =
        typeof body === 'object' && body !== null && 'stored' in body && body.stored === false;
      return { type: 'sent', stored: !trial };
    }
    return {
      type: 'failed',
      message: MESSAGES[response.status] ?? SERVER_ERROR,
      ...(response.status === 400 && { errors: readErrors(body) }),
    };
  } catch {
    return { type: 'failed', message: NETWORK_ERROR };
  }
}
