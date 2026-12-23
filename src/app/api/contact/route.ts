// 仕様: SCR-contact
// 設計: ARC-api, ARC-guards
import { checkBotId } from "botid/server";

import { createContact, storesContacts } from "@/data/contacts";
import { readContact } from "@/domain/contact";

/**
 * 判定か microCMS が答えないときに止まるまでの秒数。画面が待つ上限（20秒）より短くする。
 * 画面があきらめたあとに書けて、送り直した分と2件になるのを減らすため
 */
export const maxDuration = 15;

/** 問い合わせを受け取る。`stored` は、本当に残したか。プレビューと手元では残さない */
export async function POST(request: Request): Promise<Response> {
  try {
    // 有料の判定に切り替わらないように、無料の段階（basic）を名指しする。画面の側と同じにする
    const { isBot } = await checkBotId({
      advancedOptions: { checkLevel: "basic" },
    });
    if (isBot) return Response.json({}, { status: 403 });
    // 判定のサービスがエラーを返すと、投げずに undefined になる。人と決まったときだけ通す
    if (isBot !== false) throw new Error("ボットの判定が返ってこない");

    const received = readContact(await request.json().catch(() => null));
    if (received.type === "trapped") return Response.json({}, { status: 403 });
    // 断った理由は返さない。画面には「送れませんでした」とだけ出る
    if (received.type === "foreign") return Response.json({}, { status: 422 });
    if (received.type === "invalid") {
      return Response.json({ errors: received.errors }, { status: 400 });
    }

    const stored = storesContacts();
    if (stored) await createContact(received.contact);
    return Response.json({ stored });
  } catch (error) {
    // 問い合わせの中身は個人情報なので、記録に残さない。microCMS の説明は2行目からなので、1行目だけにする
    const reason = error instanceof Error ? error.message.split("\n")[0] : "";
    console.error("問い合わせを受け取れませんでした:", reason);
    return Response.json({}, { status: 500 });
  }
}
