// 仕様: API-revalidate, API-common
// 設計: ARC-api
import { revalidateTag } from "next/cache";

import { CONTENT_APIS } from "@/data/microcms";
import { isSignedByMicrocms } from "@/domain/webhook";

const reply = (status: number, message: string) =>
  Response.json({ message }, { status });

/** 本文から、中身の変わった API の名前を取り出す。読めなければ `undefined` */
function changedApi(body: Buffer): unknown {
  try {
    const payload: unknown = JSON.parse(body.toString());
    return payload !== null && typeof payload === "object" && "api" in payload
      ? payload.api
      : undefined;
  } catch {
    return undefined;
  }
}

/** microCMS が、中身の変わったことを知らせてくる口 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env["MICROCMS_WEBHOOK_SECRET"];
  if (!secret) {
    console.error("MICROCMS_WEBHOOK_SECRET がないので、更新の知らせを断った");
    return reply(500, "サイトの設定が足りません");
  }

  const body = Buffer.from(await request.arrayBuffer());
  const signature = request.headers.get("x-microcms-signature");
  if (!isSignedByMicrocms(body, signature, secret)) {
    return reply(401, "署名が合いません");
  }

  const api = changedApi(body);
  if (api === "contacts") {
    return reply(200, "問い合わせはサイトに出さないので、そのままにしました");
  }
  const tag = CONTENT_APIS.find((name) => name === api);
  if (!tag) return reply(400, "知らないAPIの名前です");

  // 控えはすぐに捨てず、「古い」と印を付けるだけにする。捨てると、読み直しに失敗したときに出せるものがなくなるため
  revalidateTag(tag, "max");
  return reply(200, `${tag}の表示を新しくしました`);
}
